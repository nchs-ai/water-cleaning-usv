# DFRobot 水质传感器资料汇总报告

## 1. 浊度传感器 (SKU: SEN0554)

### 产品名称和型号
- **型号**: SEN0554
- **名称**: Gravity 浊度传感器

### 技术参数
| 参数 | 规格 |
|------|------|
| 工作电压 | 5V |
| 工作电流 | <10mA (Max) |
| 响应时间 | <1s (VDD=5V Ta=25℃) |
| 工作温度 | 5~60℃ |
| 储存温度 | 0~65℃ |
| 工作寿命 | 50000h (VDD=5V Ta=25℃) |

### 接口类型
- **通信方式**: TTL串口
- **波特率**: 9600
- **数据位**: 8bit
- **校验位**: 无
- **停止位**: 1bit

### 传感器线序定义
| 颜色 | 功能 |
|------|------|
| 黑色 | GND |
| 红色 | VCC |
| 蓝色 | TX |
| 白色 | RX |

### 安装方式
- 采用非接触式安装，两个红外探头对射安装于40~50mm透明管道两侧
- 需保持探头对中

### 使用注意事项
- 非接触式检测，避免传感器因防水不足进水或被液体腐蚀
- 适用于透明管道中的液体浊度检测
- 通过测量透光率和散射率综合判断溶液浊度

### 示例代码
```cpp
#include <SoftwareSerial.h>
SoftwareSerial mySerial(6, 7); // RX, TX
unsigned char str[5] = { };
unsigned char a[5] = {0x18,0x05, 0x00, 0x01 ,0x0D};

void setup() {
  Serial.begin(9600);
  mySerial.begin(9600);
}

void loop() {
  mySerial.write(a, 5);
  while (!mySerial.available());
  while (mySerial.available() > 0) {
    for (int i = 0; i < 5; i++) {
      str[i]=mySerial.read();
      delay(5);
    }
    Serial.println(str[3],DEC); // 输出浊度百分比
    mySerial.flush();
  }
  delay(500);
}
```

---

## 2. 溶解氧传感器 (SKU: SEN0237)

### 产品名称和型号
- **型号**: SEN0237
- **名称**: 溶解氧传感器 (DFRobot Gravity)

### 技术参数

#### 溶解氧电极
| 参数 | 规格 |
|------|------|
| 电极类型 | 原电池型 |
| 检测范围 | 0~20mg/L |
| 温度范围 | 0~40℃ |
| 响应时间 | 90秒达到98%全响应（25℃） |
| 压力范围 | 0~50PSI |
| 流动条件 | 0.3 mL/s |
| 电极芯寿命 | 1年（正常使用） |
| 线缆长度 | 2米 |
| 连线接口 | BNC |

#### 信号转接板
| 参数 | 规格 |
|------|------|
| 供电电压 | 3.3~5.5V |
| 输出电压 | 0~3.0V |
| 电极接口 | BNC |
| 信号接口 | Gravity接口 (PH2.0-3P) |
| 板子尺寸 | 42mm × 32mm |

### 接口类型
- **信号输出**: 模拟信号 (0~3.0V)
- **电极接口**: BNC接口
- **主控连接**: Gravity 3P接口 (模拟)

### 引脚定义
| 标号 | 名称 | 功能描述 |
|------|------|----------|
| 1 | A | 模拟信号输出端（0~3.0V） |
| 2 | + | 电源输入正极(3.3~5.5V) |
| 3 | - | 电源输入负极 |
| 4 | BNC | 溶解氧电极连线接口 |

### 维护周期
- **浑水**: 1~2个月更换膜帽
- **清水**: 4~5个月更换膜帽
- **电极填充液**: 建议每月更换一次

### 使用注意事项
⚠️ **警告**:
- 使用前需在膜帽中加入0.5mol/L氢氧化钠溶液作为填充液，该溶液碱性较强，需戴防水手套操作
- 膜帽上的透明氧渗透膜为敏感元件，不能用指甲或尖锐物体碰触
- 测量时需轻轻搅拌液体，使溶解氧均匀分布，但不能剧烈搅拌以免产生气泡
- 电极每测一种溶液都需用清水清洗

### 校准方法
- **单点校准**: 适用于温度变化不大时
- **两点校准**: 可进行温度补偿，适用于宽温度范围测量

### 示例代码
```cpp
#include <Arduino.h>
#define DO_PIN A1
#define VREF 5000
#define ADC_RES 1024
#define TWO_POINT_CALIBRATION 0
#define READ_TEMP (25)
#define CAL1_V (1600)
#define CAL1_T (25)

const uint16_t DO_Table[41] = {
  14460, 14220, 13820, 13440, 13090, 12740, 12420, 12110, 11810, 11530,
  11260, 11010, 10770, 10530, 10300, 10080, 9860, 9660, 9460, 9270,
  9080, 8900, 8730, 8570, 8410, 8250, 8110, 7960, 7820, 7690,
  7560, 7430, 7300, 7180, 7070, 6950, 6840, 6730, 6630, 6530, 6410
};

int16_t readDO(uint32_t voltage_mv, uint8_t temperature_c) {
  uint16_t V_saturation = (uint32_t)CAL1_V + (uint32_t)35 * temperature_c - (uint32_t)CAL1_T * 35;
  return (voltage_mv * DO_Table[temperature_c] / V_saturation);
}

void setup() {
  Serial.begin(115200);
}

void loop() {
  uint8_t Temperaturet = (uint8_t)READ_TEMP;
  uint16_t ADC_Raw = analogRead(DO_PIN);
  uint16_t ADC_Voltage = uint32_t(VREF) * ADC_Raw / ADC_RES;
  uint16_t DO = readDO(ADC_Voltage, Temperaturet);
  
  Serial.print("Temperaturet:\t" + String(Temperaturet) + "\t");
  Serial.print("ADC Voltage:\t" + String(ADC_Voltage) + "\t");
  Serial.println("DO:\t" + String(DO) + "\t"); // 单位μg/L，除以1000得mg/L
  delay(1000);
}
```

---

## 3. TDS传感器 (SKU: SEN0244)

### 产品名称和型号
- **型号**: SEN0244
- **名称**: 模拟TDS传感器 (Gravity Analog TDS Sensor)

### 技术参数

#### 信号转接板
| 参数 | 规格 |
|------|------|
| 输入电压 | 3.3~5.5V |
| 输出信号 | 0~2.3V |
| 工作电流 | 3~6mA |
| TDS测量范围 | 0~1000ppm |
| TDS测量精度 | ±10% F.S.（25℃） |
| 尺寸 | 42×32mm |
| 模块接口 | PH2.0-3P |
| 电极接口 | XH2.54-2P |

#### TDS探头
| 参数 | 规格 |
|------|------|
| 探针数量 | 2 |
| 总体长度 | 83cm |
| 连线接口 | XH2.54-2P |
| 颜色 | 黑色 |
| 其他 | 防水探头 |

### 接口类型
- **信号输出**: 模拟信号 (0~2.3V)
- **主控连接**: PH2.0-3P接口
- **电极接口**: XH2.54-2P

### 引脚定义
| 标号 | 名称 | 功能描述 |
|------|------|----------|
| 1 | - | 电源输入负极 |
| 2 | + | 电源输入正极(3.3~5.5V) |
| 3 | A | 模拟信号输出端（0~2.3V） |
| 4 | Probe | TDS探头接口 |
| 5 | LED | 电源指示灯 |

### 使用注意事项
- TDS探头不能用于55℃以上的水中
- TDS探头放置位置不能太靠近容器边缘，否则会影响示数
- TDS探头头部与导线为防水，可浸入水中，但连线接口处与信号转接板不防水
- 测量用的激励源采用交流信号，可有效防止探头极化

### 校准方法
- 使用已知TDS值的标准溶液（如707ppm@25℃）
- 串口输入指令进行校准: `enter` → `cal:707` → `exit`

### 示例代码
```cpp
#define TdsSensorPin A1
#define VREF 5.0
#define ADCRes 1024
#define SCOUNT 30

int analogBuffer[SCOUNT];
int analogBufferTemp[SCOUNT];
int analogBufferIndex = 0, copyIndex = 0;
float averageVoltage = 0, tdsValue = 0, temperature = 25;

void setup() {
  Serial.begin(115200);
  pinMode(TdsSensorPin, INPUT);
}

void loop() {
  static unsigned long analogSampleTimepoint = millis();
  if (millis() - analogSampleTimepoint > 40U) {
    analogSampleTimepoint = millis();
    analogBuffer[analogBufferIndex] = analogRead(TdsSensorPin);
    analogBufferIndex++;
    if (analogBufferIndex == SCOUNT) analogBufferIndex = 0;
  }
  
  static unsigned long printTimepoint = millis();
  if (millis() - printTimepoint > 800U) {
    printTimepoint = millis();
    for (copyIndex = 0; copyIndex < SCOUNT; copyIndex++)
      analogBufferTemp[copyIndex] = analogBuffer[copyIndex];
    averageVoltage = getMedianNum(analogBufferTemp, SCOUNT) * (float)VREF / ADCRes;
    
    // 温度补偿
    float compensationCoefficient = 1.0 + 0.02 * (temperature - 25.0);
    float compensationVolatge = averageVoltage / compensationCoefficient;
    
    // 电压转TDS值
    tdsValue = (133.42 * compensationVolatge * compensationVolatge * compensationVolatge 
                - 255.86 * compensationVolatge * compensationVolatge 
                + 857.39 * compensationVolatge) * 0.5;
    
    Serial.print("TDS Value:");
    Serial.print(tdsValue, 0);
    Serial.println("ppm");
  }
}

int getMedianNum(int bArray[], int iFilterLen) {
  int bTab[iFilterLen];
  for (byte i = 0; i < iFilterLen; i++) bTab[i] = bArray[i];
  int i, j, bTemp;
  for (j = 0; j < iFilterLen - 1; j++) {
    for (i = 0; i < iFilterLen - j - 1; i++) {
      if (bTab[i] > bTab[i + 1]) {
        bTemp = bTab[i];
        bTab[i] = bTab[i + 1];
        bTab[i + 1] = bTemp;
      }
    }
  }
  if ((iFilterLen & 1) > 0) bTemp = bTab[(iFilterLen - 1) / 2];
  else bTemp = (bTab[iFilterLen / 2] + bTab[iFilterLen / 2 - 1]) / 2;
  return bTemp;
}
```

---

## 4. ORP传感器 (SKU: SEN0165)

### 产品名称和型号
- **型号**: SEN0165
- **名称**: Analog ORP Meter 模拟ORP计

### 技术参数
| 参数 | 规格 |
|------|------|
| 模块电源 | +5.00V |
| 模块尺寸 | 40mm × 27mm |
| 测量范围 | -2000mV ~ 2000mV |
| 适用温度 | 5~70℃ |
| 精度 | ±10mV (25℃) |
| 响应时间 | ≤20sec |
| 电极接口 | BNC接口 |
| 信号接口 | PH2.0接口(3脚贴片) |
| 特殊功能 | 零点校准按钮、电源指示灯 |

### 接口类型
- **信号输出**: 模拟信号
- **电极接口**: BNC接口型ORP电极
- **主控连接**: PH2.0-3P接口

### 使用注意事项
⚠️ **重要警告**:
- **ORP电极连接到电路板时，严禁按下calibration按键，否则会损坏ORP电极！**
- 请使用高品质开关电源，电压尽量接近+5.00V，电压越准，精度越高
- ORP电极使用时无需标定，直接使用即可
- 每测一种溶液都需用去离子水清洗电极
- 电极使用周期约一年，老化后应及时更换

### 维护方法
- 测量前后应用去离子水清洗电极
- 在粘稠试样中测定后，需用热去离子水反复冲洗
- 电极钝化时（敏感梯度降低、响应变慢），可用0.1M稀盐酸浸泡铂金片24小时
- 根据污染物性质选择适当溶液清洗

### 校准方法
1. 将OFFSET设为0上传代码
2. 打开串口监视器查看当前ORP值
3. 按下calibration按键保持不放，记录打印值
4. 根据打印值修改OFFSET（如打印"ORP: 8mV"，则设OFFSET为8）
5. 重新编译下载完成校准

### 示例代码
```cpp
#define VOLTAGE 5.00    // 系统电压
#define OFFSET 0        // 零漂电压，校准后修改
#define LED 13
#define ArrayLenth 40
#define orpPin 1        // ORP输出连接到Arduino模拟口1

int orpArray[ArrayLenth];
int orpArrayIndex=0;
double orpValue;

double avergearray(int* arr, int number) {
  int i, max, min;
  double avg;
  long amount=0;
  
  if(number<=0) return 0;
  if(number<5) {
    for(i=0;i<number;i++) amount+=arr[i];
    avg = amount/number;
    return avg;
  } else {
    if(arr[0]<arr[1]){ min = arr[0]; max=arr[1]; }
    else{ min=arr[1]; max=arr[0]; }
    
    for(i=2;i<number;i++){
      if(arr[i]<min){ amount+=min; min=arr[i]; }
      else if(arr[i]>max){ amount+=max; max=arr[i]; }
      else{ amount+=arr[i]; }
    }
    avg = (double)amount/(number-2);
  }
  return avg;
}

void setup() {
  Serial.begin(9600);
  pinMode(LED,OUTPUT);
}

void loop() {
  static unsigned long orpTimer=millis();
  static unsigned long printTime=millis();
  
  if(millis() >= orpTimer) {
    orpTimer=millis()+20;
    orpArray[orpArrayIndex++]=analogRead(orpPin);
    if (orpArrayIndex==ArrayLenth) orpArrayIndex=0;
    
    // 模拟值转换为ORP值
    orpValue=((30*(double)VOLTAGE*1000)-(75*avergearray(orpArray, ArrayLenth)*VOLTAGE*1000/1024))/75-OFFSET;
  }
  
  if(millis() >= printTime) {
    printTime=millis()+800;
    Serial.print("ORP: ");
    Serial.print((int)orpValue);
    Serial.println("mV");
    digitalWrite(LED,1-digitalRead(LED));
  }
}
```

---

## 汇总对比表

| 传感器 | 型号 | 接口类型 | 工作电压 | 测量范围 | 精度 | 响应时间 |
|--------|------|----------|----------|----------|------|----------|
| 浊度传感器 | SEN0554 | TTL串口 | 5V | 定性分析 | - | <1s |
| 溶解氧传感器 | SEN0237 | 模拟(0-3V) | 3.3~5.5V | 0~20mg/L | - | 90s |
| TDS传感器 | SEN0244 | 模拟(0-2.3V) | 3.3~5.5V | 0~1000ppm | ±10% F.S. | - |
| ORP传感器 | SEN0165 | 模拟 | 5V | -2000~2000mV | ±10mV | ≤20s |

---

## 参考资料来源
1. [浊度传感器 Wiki](https://wiki.dfrobot.com.cn/_SKU_SEN0554_%E6%B5%8A%E5%BA%A6%E4%BC%A0%E6%84%9F%E5%99%A8)
2. [溶解氧传感器 Wiki](https://wiki.dfrobot.com.cn/_SKU_SEN0237_%E6%BA%B6%E8%A7%A3%E6%B0%A7%E4%BC%A0%E6%84%9F%E5%99%A8)
3. [TDS传感器 Wiki](https://wiki.dfrobot.com.cn/_SKU_SEN0244_%E6%A8%A1%E6%8B%9FTDS%E4%BC%A0%E6%84%9F%E5%99%A8)
4. [ORP传感器 Wiki](https://wiki.dfrobot.com.cn/_SKU_SEN0165_Analog_ORP_Meter_%E6%A8%A1%E6%8B%9FORP%E8%AE%A1)

---
*报告生成时间: 2026-03-18*
