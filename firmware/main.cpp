/*!
 * 智能水域垃圾打捞系统
 *
 * 状态机:
 *   IDLE       — 待机，所有执行器停止
 *   CRUISING   — 巡航，电机转动，舵机放平
 *   COLLECTING — 发现垃圾，电机停止，舵机抬起
 *
 * MQTT 指令:
 *   "START" — 启动巡航
 *   "STOP"  — 停止巡航
 *   "CK"    — 查询全量状态
 *   "RESET" — 清零垃圾计数
 *
 * 上报事件 (type):
 *   "online"           — 上线
 *   "started"          — 已启动巡航
 *   "stopped"          — 已停止巡航
 *   "garbage_detected" — 检测到垃圾
 *   "cruising_resumed" — 垃圾取走，恢复巡航
 *   "counters_reset"   — 计数已清零
 *   "water_quality"    — 水质等级变化
 *   "report"           — CK 查询应答
 *   "reconnected"      — 网络重连成功
 *   "vision_error"     — 视觉模块连续通信失败，设备已停机
 *   "collection_timeout" — 收集状态超时，设备已停机
 */

#include <MPython.h>
#include <DFRobot_Iot.h>
#include <IOBOX_Motor.h>
#include <DFRobot_Servo.h>
#include <DFRobot_HuskyLens.h>
#include <atomic>

// ==================== 常量 ====================

// HuskyLens ID
#define ID_BG           1
#define ID_HAZ          2
#define ID_REC          3

// 舵机角度
#define ANG_UP          150
#define ANG_DOWN        90

// 电机速度
#define SPD_CRUISE      255

// 浊度阈值
#define TH_VBAD         800
#define TH_BAD          1600
#define TH_FAIR         2500

// 调度周期 ms
#define T_SENSOR        200
#define T_SCREEN        500
#define T_VISION        200

// 业务状态
#define S_IDLE          0
#define S_CRUISE        1
#define S_COLLECT       2

// 命令
#define C_NONE          0x00
#define C_QUERY         0x01
#define C_START         0x02
#define C_STOP          0x04
#define C_RESET         0x08

// 水质
#define WQ_VPOOR        0
#define WQ_POOR         1
#define WQ_FAIR         2
#define WQ_GOOD         3

// 网络状态
#define N_WIFI_START    0
#define N_WIFI_WAIT     1
#define N_MQTT_START    2
#define N_MQTT_WAIT     3
#define N_READY         4
#define N_RETRY_WAIT    5

#define NET_WIFI_TIMEOUT 8000UL
#define NET_MQTT_TIMEOUT 5000UL
#define NET_RETRY_GAP    3000UL

// 防抖与故障保护
#define WQ_CONFIRM_SAMPLES    3
#define VISION_CONFIRM_FRAMES 3
#define VISION_CLEAR_FRAMES   3
#define VISION_FAIL_LIMIT     5
#define VISION_REARM_GAP      1500UL
#define COLLECT_TIMEOUT       15000UL

// ==================== MQTT ====================
// Replace the placeholders below with your own credentials before flashing.
// topics[0]  — Easy IoT topic identifier of your device
// MQTT_KEY   — Easy IoT account "Iot_id" (username)
// MQTT_PASS  — Easy IoT account "Iot_pwd" (password)
// MQTT_DEVID — device id bound to the topic
// All values come from your own account at https://iot.dfrobot.com.cn
const String topics[] = {"YOUR_TOPIC_ID", "", "", "", ""};

const char* WIFI_SSID  = "YOUR_WIFI_SSID";
const char* WIFI_PASS  = "YOUR_WIFI_PASSWORD";
const char* MQTT_HOST  = "iot.dfrobot.com.cn";
const char* MQTT_KEY   = "YOUR_IOT_ID";
const char* MQTT_DEVID = "YOUR_DEVICE_ID";
const char* MQTT_PASS  = "YOUR_IOT_PWD";

// ==================== 全局 ====================
std::atomic<uint8_t> g_cmdFlags(C_NONE);

uint8_t  g_state           = S_IDLE;
uint32_t g_cntHaz          = 0;
uint32_t g_cntRec          = 0;

int      g_turb            = 0;
bool     g_turbInit        = false;
uint8_t  g_collType        = ID_BG;
uint8_t  g_lastWQ          = WQ_GOOD;
uint8_t  g_wqCandidate     = WQ_GOOD;
uint8_t  g_wqCandidateCnt  = 0;
bool     g_wqInit          = false;

uint8_t  g_visionCandidate = ID_BG;
uint8_t  g_visionConfirm   = 0;
uint8_t  g_visionClear     = 0;
uint8_t  g_visionFail      = 0;
bool     g_hasCollected    = false;
unsigned long g_collectStart   = 0;
unsigned long g_lastCollectEnd = 0;

bool     g_wifiOK          = false;
bool     g_mqttOK          = false;
bool     g_netEverReady    = false;
bool     g_mqttInited      = false;

uint8_t  g_netState        = N_WIFI_START;

unsigned long g_tS = 0;
unsigned long g_tD = 0;
unsigned long g_tV = 0;
unsigned long g_tN = 0;
unsigned long g_boot = 0;

// ==================== 硬件 ====================
DFRobot_Iot       myIot;
DFRobot_HuskyLens husky;
Servo             svo;
IOBOX_Motor       mot;

// ==================== 工具 ====================

unsigned long upSec() {
    return (millis() - g_boot) / 1000;
}

uint32_t totalCount() {
    return g_cntHaz + g_cntRec;
}

uint8_t turbToWQ(int t) {
    if (t <= TH_VBAD) return WQ_VPOOR;
    if (t <= TH_BAD)  return WQ_POOR;
    if (t <= TH_FAIR) return WQ_FAIR;
    return WQ_GOOD;
}

uint8_t currentWQ() {
    return g_wqInit ? g_lastWQ : turbToWQ(g_turb);
}

const char* wqStr(uint8_t w) {
    switch (w) {
        case WQ_VPOOR: return "very_poor";
        case WQ_POOR:  return "poor";
        case WQ_FAIR:  return "fair";
        default:       return "good";
    }
}

const char* stStr(uint8_t s) {
    switch (s) {
        case S_IDLE:    return "idle";
        case S_CRUISE:  return "cruising";
        case S_COLLECT: return "collecting";
        default:        return "unknown";
    }
}

// ==================== 执行器控制 ====================

void actIdle() {
    mot.motorStop(mot.M1);
    svo.angle(ANG_DOWN);
}

void actCruise() {
    mot.motorRun(mot.M1, mot.CW, SPD_CRUISE);
    svo.angle(ANG_DOWN);
}

void actCollect() {
    mot.motorStop(mot.M1);
    svo.angle(ANG_UP);
}

// ==================== 状态切换（核心） ====================

void enterState(uint8_t newState, const char* event, uint8_t cls = ID_BG);

void enterState(uint8_t newState, const char* event, uint8_t cls) {
    if (newState > S_COLLECT) {
        newState = S_IDLE;
        event = "invalid_state";
        cls = ID_BG;
    }

    g_state = newState;

    switch (newState) {
        case S_IDLE:    actIdle();    break;
        case S_CRUISE:  actCruise();  break;
        case S_COLLECT: actCollect(); break;
        default:        actIdle();    break;
    }

    if (!myIot.connected()) return;

    const uint32_t total = totalCount();

    if (cls != ID_BG) {
        char buf[256];
        snprintf(buf, sizeof(buf),
            "{\"type\":\"%s\",\"state\":\"%s\",\"class\":\"%s\","
            "\"turbidity\":%d,\"waterQuality\":\"%s\","
            "\"hazardous\":%lu,\"recyclable\":%lu,\"total\":%lu,\"uptime\":%lu}",
            event, stStr(newState),
            (cls == ID_HAZ) ? "hazardous" : "recyclable",
            g_turb, wqStr(currentWQ()),
            static_cast<unsigned long>(g_cntHaz),
            static_cast<unsigned long>(g_cntRec),
            static_cast<unsigned long>(total), upSec());
        myIot.publish(topics[0], buf);
    } else {
        char buf[256];
        snprintf(buf, sizeof(buf),
            "{\"type\":\"%s\",\"state\":\"%s\","
            "\"turbidity\":%d,\"waterQuality\":\"%s\","
            "\"hazardous\":%lu,\"recyclable\":%lu,\"total\":%lu,\"uptime\":%lu}",
            event, stStr(newState),
            g_turb, wqStr(currentWQ()),
            static_cast<unsigned long>(g_cntHaz),
            static_cast<unsigned long>(g_cntRec),
            static_cast<unsigned long>(total), upSec());
        myIot.publish(topics[0], buf);
    }
}

// ==================== MQTT 上报 ====================

void pubReport() {
    if (!myIot.connected()) return;

    const uint32_t total = totalCount();

    char buf[256];
    snprintf(buf, sizeof(buf),
        "{\"type\":\"report\",\"state\":\"%s\","
        "\"turbidity\":%d,\"waterQuality\":\"%s\","
        "\"hazardous\":%lu,\"recyclable\":%lu,\"total\":%lu,"
        "\"uptime\":%lu,\"rssi\":%d}",
        stStr(g_state), g_turb, wqStr(currentWQ()),
        static_cast<unsigned long>(g_cntHaz),
        static_cast<unsigned long>(g_cntRec),
        static_cast<unsigned long>(total), upSec(), WiFi.RSSI());
    myIot.publish(topics[0], buf);
}

void pubWQ(uint8_t oldW, uint8_t newW) {
    if (!myIot.connected()) return;

    char buf[200];
    snprintf(buf, sizeof(buf),
        "{\"type\":\"water_quality\",\"state\":\"%s\","
        "\"from\":\"%s\",\"to\":\"%s\","
        "\"direction\":\"%s\",\"turbidity\":%d,\"uptime\":%lu}",
        stStr(g_state), wqStr(oldW), wqStr(newW),
        (newW < oldW) ? "deteriorating" : "improving",
        g_turb, upSec());
    myIot.publish(topics[0], buf);
}

void pubConnEvent(const char* type) {
    if (!myIot.connected()) return;

    const uint32_t total = totalCount();

    char buf[256];
    snprintf(buf, sizeof(buf),
        "{\"type\":\"%s\",\"state\":\"%s\","
        "\"turbidity\":%d,\"waterQuality\":\"%s\","
        "\"hazardous\":%lu,\"recyclable\":%lu,\"total\":%lu,\"uptime\":%lu}",
        type, stStr(g_state),
        g_turb, wqStr(currentWQ()),
        static_cast<unsigned long>(g_cntHaz),
        static_cast<unsigned long>(g_cntRec),
        static_cast<unsigned long>(total), upSec());
    myIot.publish(topics[0], buf);
}

// ==================== 传感器 ====================

void readSensor() {
    const int raw = analogRead(P1);

    // 简单低通滤波，降低 ADC 抖动对水质等级的影响。
    if (!g_turbInit) {
        g_turb = raw;
        g_turbInit = true;
    } else {
        g_turb = (g_turb * 3 + raw) / 4;
    }

    uint8_t wq = turbToWQ(g_turb);
    if (!g_wqInit) {
        g_lastWQ = wq;
        g_wqCandidate = wq;
        g_wqCandidateCnt = 0;
        g_wqInit = true;
        return;
    }

    if (wq == g_lastWQ) {
        g_wqCandidate = wq;
        g_wqCandidateCnt = 0;
        return;
    }

    if (wq != g_wqCandidate) {
        g_wqCandidate = wq;
        g_wqCandidateCnt = 1;
        return;
    }

    if (g_wqCandidateCnt < WQ_CONFIRM_SAMPLES) {
        g_wqCandidateCnt++;
    }

    if (g_wqCandidateCnt >= WQ_CONFIRM_SAMPLES) {
        uint8_t old = g_lastWQ;
        g_lastWQ = wq;
        g_wqCandidateCnt = 0;

        if (wq < old) {
            if (wq == WQ_VPOOR) {
                buzz.play(DADADADUM, Once);
            } else {
                buzz.play(WAWAWAWAA, Once);
            }
        }

        pubWQ(old, wq);
    }
}

// ==================== LED ====================

void updateLED() {
    switch (g_state) {
        case S_IDLE:
            rgb.write(-1, 0x0000FF);
            return;

        case S_COLLECT:
            rgb.write(-1, 0xFF00FF);
            return;

        case S_CRUISE: {
            const uint8_t wq = currentWQ();
            if (wq == WQ_VPOOR) {
                rgb.write(-1, 0xFF0000);
            } else if (wq == WQ_POOR) {
                rgb.write(-1, 0xFF8C00);
            } else if (wq == WQ_FAIR) {
                rgb.write(-1, 0xFFFF00);
            } else {
                rgb.write(-1, 0x00FF00);
            }
            return;
        }
    }
}

// ==================== 屏幕 ====================

void updateScreen() {
    const uint32_t total = totalCount();
    char line[40];

    display.setCursorLine(1);
    snprintf(line, sizeof(line), "[%s] T:%d   ", stStr(g_state), g_turb);
    display.printLine(line);

    display.setCursorLine(2);
    snprintf(line, sizeof(line), "H:%lu R:%lu A:%lu   ",
        static_cast<unsigned long>(g_cntHaz),
        static_cast<unsigned long>(g_cntRec),
        static_cast<unsigned long>(total));
    display.printLine(line);

    display.setCursorLine(3);
    snprintf(line, sizeof(line), "WQ:%s %lus   ",
        wqStr(currentWQ()), upSec());
    display.printLine(line);

    display.setCursorLine(4);
    switch (g_state) {
        case S_IDLE:
            display.printLine("A=Start  B=Stop     ");
            break;

        case S_CRUISE:
            display.printLine("~ Cruising...       ");
            break;

        case S_COLLECT:
            if (g_collType == ID_HAZ) {
                display.printLine("[!] HAZARDOUS       ");
            } else {
                display.printLine("[*] RECYCLABLE      ");
            }
            break;
    }
}

// ==================== 视觉 ====================

void doVision() {
    const unsigned long now = millis();

    if (!husky.request()) {
        if (g_visionFail < VISION_FAIL_LIMIT) {
            g_visionFail++;
        }

        // 连续视觉通信失败时停止设备，避免失去识别能力后继续巡航。
        if (g_visionFail >= VISION_FAIL_LIMIT && g_state != S_IDLE) {
            g_collType = ID_BG;
            g_visionCandidate = ID_BG;
            g_visionConfirm = 0;
            g_visionClear = 0;
            enterState(S_IDLE, "vision_error");
        }
        return;
    }

    g_visionFail = 0;

    bool haz = husky.isAppear(ID_HAZ, HUSKYLENSResultBlock);
    bool rec = husky.isAppear(ID_REC, HUSKYLENSResultBlock);

    switch (g_state) {
        case S_CRUISE: {
            if (g_hasCollected && now - g_lastCollectEnd < VISION_REARM_GAP) {
                g_visionCandidate = ID_BG;
                g_visionConfirm = 0;
                break;
            }

            const uint8_t detected = haz ? ID_HAZ : (rec ? ID_REC : ID_BG);
            if (detected == ID_BG) {
                g_visionCandidate = ID_BG;
                g_visionConfirm = 0;
                break;
            }

            if (detected != g_visionCandidate) {
                g_visionCandidate = detected;
                g_visionConfirm = 1;
                break;
            }

            if (g_visionConfirm < VISION_CONFIRM_FRAMES) {
                g_visionConfirm++;
            }

            if (g_visionConfirm >= VISION_CONFIRM_FRAMES) {
                g_collType = detected;
                if (detected == ID_HAZ) {
                    g_cntHaz++;
                } else {
                    g_cntRec++;
                }

                g_collectStart = now;
                g_visionCandidate = ID_BG;
                g_visionConfirm = 0;
                g_visionClear = 0;
                enterState(S_COLLECT, "garbage_detected", g_collType);
            }
            break;
        }

        case S_COLLECT:
            if (!haz && !rec) {
                if (g_visionClear < VISION_CLEAR_FRAMES) {
                    g_visionClear++;
                }
            } else {
                g_visionClear = 0;
            }

            if (g_visionClear >= VISION_CLEAR_FRAMES) {
                uint8_t was = g_collType;
                g_collType = ID_BG;
                g_visionClear = 0;
                g_lastCollectEnd = now;
                g_hasCollected = true;
                enterState(S_CRUISE, "cruising_resumed", was);
            } else if (now - g_collectStart >= COLLECT_TIMEOUT) {
                // 长时间无法确认垃圾离开时停机，等待人工检查或重新启动。
                g_collType = ID_BG;
                g_visionClear = 0;
                enterState(S_IDLE, "collection_timeout");
            }
            break;
    }
}

// ==================== 命令处理 ====================

void doCmd() {
    const uint8_t pending = g_cmdFlags.exchange(C_NONE, std::memory_order_acq_rel);
    if (pending == C_NONE) return;

    // STOP 优先级最高；同一周期同时收到 START 和 STOP 时保持停机。
    if (pending & C_STOP) {
        if (g_state != S_IDLE) {
            g_collType = ID_BG;
            g_visionCandidate = ID_BG;
            g_visionConfirm = 0;
            g_visionClear = 0;
            enterState(S_IDLE, "stopped");
        }
    } else if (pending & C_START) {
        if (g_state == S_IDLE) {
            g_collType = ID_BG;
            g_visionCandidate = ID_BG;
            g_visionConfirm = 0;
            g_visionClear = 0;
            g_visionFail = 0;
            enterState(S_CRUISE, "started");
        }
    }

    if (pending & C_RESET) {
        g_cntHaz = 0;
        g_cntRec = 0;
        if (myIot.connected()) {
            char buf[200];
            snprintf(buf, sizeof(buf),
                "{\"type\":\"counters_reset\",\"state\":\"%s\","
                "\"hazardous\":0,\"recyclable\":0,\"total\":0,\"uptime\":%lu}",
                stStr(g_state), upSec());
            myIot.publish(topics[0], buf);
        }
    }

    if (pending & C_QUERY) {
        pubReport();
    }
}

// ==================== 网络状态机 ====================

void netGoto(uint8_t s) {
    g_netState = s;
    g_tN = millis();
}

void initNet() {
    g_wifiOK = false;
    g_mqttOK = false;
    g_netEverReady = false;
    g_mqttInited = false;

    display.fillScreen(0);
    display.setCursorLine(1);
    display.printLine("WiFi...");
    display.setCursorLine(2);
    display.printLine("MQTT...");

    netGoto(N_WIFI_START);
}

void netTick() {
    switch (g_netState) {
        case N_WIFI_START:
            g_wifiOK = false;
            g_mqttOK = false;

            display.setCursorLine(1);
            display.printLine("WiFi...           ");

            myIot.wifiConnect(WIFI_SSID, WIFI_PASS);
            netGoto(N_WIFI_WAIT);
            break;

        case N_WIFI_WAIT:
            if (myIot.wifiStatus()) {
                g_wifiOK = true;
                display.setCursorLine(1);
                display.printLine("WiFi OK           ");
                netGoto(N_MQTT_START);
            } else if (millis() - g_tN >= NET_WIFI_TIMEOUT) {
                display.setCursorLine(1);
                display.printLine("WiFi retry        ");
                netGoto(N_RETRY_WAIT);
            }
            break;

        case N_MQTT_START:
            display.setCursorLine(2);
            display.printLine("MQTT...           ");

            if (!g_mqttInited) {
                myIot.init(MQTT_HOST, MQTT_KEY, MQTT_DEVID, MQTT_PASS, topics, 1883);
                g_mqttInited = true;
            }

            myIot.connect();
            netGoto(N_MQTT_WAIT);
            break;

        case N_MQTT_WAIT:
            if (!myIot.wifiStatus()) {
                g_wifiOK = false;
                g_mqttOK = false;
                g_mqttInited = false;
                netGoto(N_RETRY_WAIT);
            } else if (myIot.connected()) {
                g_mqttOK = true;

                display.setCursorLine(2);
                display.printLine("MQTT OK           ");

                if (!g_netEverReady) {
                    g_netEverReady = true;
                    pubConnEvent("online");
                } else {
                    pubConnEvent("reconnected");
                }

                netGoto(N_READY);
            } else if (millis() - g_tN >= NET_MQTT_TIMEOUT) {
                display.setCursorLine(2);
                display.printLine("MQTT retry        ");
                netGoto(N_RETRY_WAIT);
            }
            break;

        case N_READY:
            if (!myIot.wifiStatus()) {
                g_wifiOK = false;
                g_mqttOK = false;
                g_mqttInited = false;
                netGoto(N_RETRY_WAIT);
            } else if (!myIot.connected()) {
                g_mqttOK = false;
                netGoto(N_RETRY_WAIT);
            }
            break;

        case N_RETRY_WAIT:
            if (millis() - g_tN >= NET_RETRY_GAP) {
                if (myIot.wifiStatus()) {
                    netGoto(N_MQTT_START);
                } else {
                    netGoto(N_WIFI_START);
                }
            }
            break;
    }

    yield();
}

// ==================== 回调 ====================

void onCK() {
    g_cmdFlags.fetch_or(C_QUERY, std::memory_order_relaxed);
}

void onSTART() {
    g_cmdFlags.fetch_or(C_START, std::memory_order_relaxed);
}

void onSTOP() {
    g_cmdFlags.fetch_or(C_STOP, std::memory_order_relaxed);
}

void onRESET() {
    g_cmdFlags.fetch_or(C_RESET, std::memory_order_relaxed);
}

void onBtnA() {
    g_cmdFlags.fetch_or(C_START, std::memory_order_relaxed);
}

void onBtnB() {
    g_cmdFlags.fetch_or(C_STOP, std::memory_order_relaxed);
}

// ==================== SETUP ====================

void setup() {
    mPython.begin();
    g_boot = millis();

    // 先将执行器置于安全状态，再初始化可能阻塞的外设。
    mot.motorStop(mot.M1);

    svo.attach(P8);
    svo.angle(ANG_DOWN);

    myIot.setMqttCallback(topics[0], "CK",    onCK);
    myIot.setMqttCallback(topics[0], "START", onSTART);
    myIot.setMqttCallback(topics[0], "STOP",  onSTOP);
    myIot.setMqttCallback(topics[0], "RESET", onRESET);

    buttonA.setPressedCallback(onBtnA);
    buttonB.setPressedCallback(onBtnB);

    husky.beginI2CUntilSuccess();
    husky.writeAlgorithm(ALGORITHM_OBJECT_CLASSIFICATION);

    actIdle();
    initNet();
}

// ==================== LOOP ====================

void loop() {
    // 先处理 STOP 等控制命令，避免在同一轮视觉处理中继续动作。
    doCmd();

    netTick();

    // 网络库可能消耗一定时间，因此在其后重新获取当前时间。
    unsigned long now = millis();

    // MQTT 回调可能在网络处理期间产生新命令。
    doCmd();

    if (now - g_tS >= T_SENSOR) {
        g_tS = now;
        readSensor();
        updateLED();
    }

    if (now - g_tD >= T_SCREEN) {
        g_tD = now;
        updateScreen();
    }

    if (g_state != S_IDLE && now - g_tV >= T_VISION) {
        g_tV = now;
        doVision();
    }

    yield();
}
