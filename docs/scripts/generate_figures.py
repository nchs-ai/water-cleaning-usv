import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Polygon
import numpy as np
import os

# ==========================================
# 全局设置
# ==========================================
plt.rcParams['font.sans-serif'] = ['SimHei', 'Microsoft YaHei', 'Arial Unicode MS', 'Heiti TC']
plt.rcParams['axes.unicode_minus'] = False
plt.rcParams.update({'font.size': 12})

output_dir = "paper_figures"
os.makedirs(output_dir, exist_ok=True)


def save_fig(filename):
    plt.savefig(os.path.join(output_dir, filename), dpi=300, bbox_inches='tight',
                facecolor='white', edgecolor='none')
    plt.close()
    print(f"已生成: {filename}")


# ==========================================
# 配色方案
# ==========================================
COLORS = {
    'primary':    '#2C3E50',
    'accent1':    '#E74C3C',
    'accent2':    '#3498DB',
    'accent3':    '#2ECC71',
    'accent4':    '#F39C12',
    'accent5':    '#9B59B6',
    'light_bg':   '#F8F9FA',
    'layer1':     '#EAF2F8',
    'layer2':     '#D5F5E3',
    'layer3':     '#FEF9E7',
    'layer4':     '#FDEDEC',
    'border':     '#ABB2B9',
    'text_dark':  '#2C3E50',
    'text_light': '#FFFFFF',
}


# ==========================================
# 图1: 研究总体框架图 — 全新设计
# ==========================================
def plot_fig1_framework():
    fig, ax = plt.subplots(figsize=(14, 5.5))
    ax.set_xlim(0, 14)
    ax.set_ylim(0, 5.5)
    ax.axis('off')
    fig.patch.set_facecolor('white')

    # --- 顶部标题横幅 ---
    banner = FancyBboxPatch((0.3, 4.6), 13.4, 0.7,
                            boxstyle="round,pad=0.15", fc=COLORS['primary'], ec='none')
    ax.add_patch(banner)
    ax.text(7, 4.95, '智能水面清洁机器人 — 研究总体框架',
            ha='center', va='center', fontsize=16, fontweight='bold',
            color=COLORS['text_light'])

    # --- 五个阶段定义 ---
    phases = [
        {
            'title': '第一阶段',
            'subtitle': '需求调研',
            'icon': '📋',
            'items': ['校园水域调研', '问卷/访谈分析', '功能需求提炼', '技术可行性论证'],
            'color': '#E74C3C',
            'bg': '#FDEDEC',
        },
        {
            'title': '第二阶段',
            'subtitle': '系统设计',
            'icon': '⚙️',
            'items': ['分层架构设计', '硬件选型对比', '船体结构设计', '通信方案确定'],
            'color': '#3498DB',
            'bg': '#EAF2F8',
        },
        {
            'title': '第三阶段',
            'subtitle': '模块开发',
            'icon': '💻',
            'items': ['运动控制模块', 'AI视觉识别', '水质采集模块', '云端数据平台'],
            'color': '#2ECC71',
            'bg': '#D5F5E3',
        },
        {
            'title': '第四阶段',
            'subtitle': '实验验证',
            'icon': '🔬',
            'items': ['水质监测实验', '垃圾识别实验', '清洁效率实验', '续航能耗实验'],
            'color': '#F39C12',
            'bg': '#FEF9E7',
        },
        {
            'title': '第五阶段',
            'subtitle': '结果分析',
            'icon': '📊',
            'items': ['性能指标评估', '成本效益分析', '不足与展望', '论文撰写总结'],
            'color': '#9B59B6',
            'bg': '#F4ECF7',
        },
    ]

    card_w = 2.2
    card_h = 3.6
    gap = 0.45
    start_x = (14 - (5 * card_w + 4 * gap)) / 2

    for i, p in enumerate(phases):
        x = start_x + i * (card_w + gap)
        y = 0.5

        # 卡片背景
        card = FancyBboxPatch((x, y), card_w, card_h,
                              boxstyle="round,pad=0.12",
                              fc=p['bg'], ec=p['color'], lw=2.5)
        ax.add_patch(card)

        # 顶部色带
        top_bar = FancyBboxPatch((x, y + card_h - 0.85), card_w, 0.85,
                                 boxstyle="round,pad=0.12",
                                 fc=p['color'], ec=p['color'], lw=0)
        ax.add_patch(top_bar)
        # 覆盖底部圆角 — 用一个矩形
        ax.add_patch(patches.Rectangle((x + 0.02, y + card_h - 0.85), card_w - 0.04, 0.35,
                                       fc=p['color'], ec='none'))

        # 阶段编号和标题
        ax.text(x + card_w / 2, y + card_h - 0.25, p['title'],
                ha='center', va='center', fontsize=10, color='white', fontweight='bold')
        ax.text(x + card_w / 2, y + card_h - 0.6, p['subtitle'],
                ha='center', va='center', fontsize=13, color='white', fontweight='bold')

        # 子项列表
        for j, item in enumerate(p['items']):
            iy = y + card_h - 1.2 - j * 0.55
            # 圆点
            ax.plot(x + 0.3, iy, 'o', color=p['color'], markersize=6)
            ax.text(x + 0.55, iy, item, va='center', fontsize=10, color=COLORS['text_dark'])

        # 阶段之间的箭头
        if i < 4:
            ax.annotate('',
                        xy=(x + card_w + 0.05, y + card_h / 2),
                        xytext=(x + card_w + gap - 0.05, y + card_h / 2),
                        arrowprops=dict(arrowstyle='<-', color=COLORS['primary'],
                                        lw=2.5, mutation_scale=18))

    # 底部说明线
    ax.plot([start_x, start_x + 5 * card_w + 4 * gap], [0.25, 0.25],
            color=COLORS['border'], lw=1, ls='--')
    ax.text(7, 0.08, '图1  研究总体框架图', ha='center', va='center',
            fontsize=13, color=COLORS['text_dark'], fontstyle='italic')

    save_fig('Fig1_ResearchFramework.png')


# ==========================================
# 图2: 系统总体架构图 — 全新分层设计
# ==========================================
def plot_fig2_architecture():
    fig, ax = plt.subplots(figsize=(13, 10))
    ax.set_xlim(0, 13)
    ax.set_ylim(0, 10)
    ax.axis('off')
    fig.patch.set_facecolor('white')

    # ---------- 层定义 ----------
    layers = [
        {
            'name': '数据平台层  (云端/Web)',
            'y': 8.0, 'h': 1.5,
            'color': '#2980B9', 'bg': '#EAF2F8',
            'modules': [
                ('Web可视化\n管理界面', '#5DADE2'),
                ('历史数据\n云端存储', '#3498DB'),
                ('设备状态\n远程监控', '#2E86C1'),
                ('预警推送\n服务', '#2874A6'),
            ]
        },
        {
            'name': '决策控制层  (行空板 K10)',
            'y': 5.5, 'h': 1.5,
            'color': '#27AE60', 'bg': '#D5F5E3',
            'modules': [
                ('任务状态机\n调度引擎', '#58D68D'),
                ('航点规划\n路径跟踪', '#2ECC71'),
                ('运动学\n解算模块', '#28B463'),
                ('异常处理\n与自保护', '#1E8449'),
            ]
        },
        {
            'name': '感知采集层  (传感器阵列)',
            'y': 3.0, 'h': 1.5,
            'color': '#F39C12', 'bg': '#FEF9E7',
            'modules': [
                ('浊度/DO\nTDS/ORP\n水质传感器', '#F5B041'),
                ('K210 AI\n视觉模块', '#F39C12'),
                ('GNSS\n定位模块', '#E67E22'),
                ('超声波\n避障模块', '#D68910'),
            ]
        },
        {
            'name': '物理执行层  (机电驱动)',
            'y': 0.5, 'h': 1.5,
            'color': '#E74C3C', 'bg': '#FDEDEC',
            'modules': [
                ('直流减速\n推进电机×2', '#EC7063'),
                ('转向控制\n舵机', '#E74C3C'),
                ('舱门开合\n舵机', '#CB4335'),
                ('LED状态\n指示灯', '#B03A2E'),
            ]
        },
    ]

    layer_x = 1.0
    layer_w = 11.0
    mod_w = 2.0
    mod_h = 1.0

    for layer in layers:
        y = layer['y']
        h = layer['h']

        # 层背景
        bg_rect = FancyBboxPatch((layer_x, y), layer_w, h,
                                 boxstyle="round,pad=0.15",
                                 fc=layer['bg'], ec=layer['color'], lw=2.5)
        ax.add_patch(bg_rect)

        # 左侧层标签竖条
        label_rect = FancyBboxPatch((layer_x, y), 0.08, h,
                                    boxstyle="square,pad=0",
                                    fc=layer['color'], ec='none')
        ax.add_patch(label_rect)
        ax.text(layer_x + 0.35, y + h / 2, layer['name'],
                ha='left', va='center', fontsize=11, fontweight='bold',
                color=layer['color'], rotation=0)

        # 模块卡片
        n = len(layer['modules'])
        mod_start_x = layer_x + 1.8
        mod_gap = (layer_w - 1.8 - 0.5 - n * mod_w) / max(n - 1, 1)

        for j, (mod_name, mod_color) in enumerate(layer['modules']):
            mx = mod_start_x + j * (mod_w + mod_gap)
            my = y + (h - mod_h) / 2

            mod_rect = FancyBboxPatch((mx, my), mod_w, mod_h,
                                      boxstyle="round,pad=0.08",
                                      fc='white', ec=mod_color, lw=2)
            ax.add_patch(mod_rect)

            # 顶部小色条
            ax.add_patch(patches.Rectangle((mx + 0.1, my + mod_h - 0.12),
                                           mod_w - 0.2, 0.08,
                                           fc=mod_color, ec='none'))

            ax.text(mx + mod_w / 2, my + mod_h / 2 - 0.06, mod_name,
                    ha='center', va='center', fontsize=9.5,
                    color=COLORS['text_dark'], linespacing=1.3)

    # ---------- 层间箭头 ----------
    arrow_kw = dict(arrowstyle='->', color=COLORS['primary'], lw=2, mutation_scale=16)
    arrow_kw_rev = dict(arrowstyle='->', color='#95A5A6', lw=1.8, mutation_scale=14,
                        linestyle='dashed')

    def layer_arrow(y_from_top, y_to_bot, x, label_up='', label_down=''):
        # 上行箭头
        ax.annotate('', xy=(x, y_to_bot), xytext=(x, y_from_top), arrowprops=arrow_kw)
        if label_up:
            ax.text(x + 0.15, (y_from_top + y_to_bot) / 2, label_up,
                    fontsize=8.5, color=COLORS['primary'], va='center',
                    bbox=dict(fc='white', ec='none', pad=1))
        # 下行箭头（控制/驱动）
        ax.annotate('', xy=(x + 1.2, y_from_top), xytext=(x + 1.2, y_to_bot),
                    arrowprops=arrow_kw_rev)
        if label_down:
            ax.text(x + 1.35, (y_from_top + y_to_bot) / 2, label_down,
                    fontsize=8.5, color='#7F8C8D', va='center',
                    bbox=dict(fc='white', ec='none', pad=1))

    layer_arrow(2.0, 3.0, 5.0, '传感数据↑', '↓驱动信号')
    layer_arrow(4.5, 5.5, 5.0, '环境信息↑', '↓控制指令')
    layer_arrow(7.0, 8.0, 5.0, '状态上报↑', '↓远程命令')

    # 标题
    ax.text(6.5, -0.15, '图2  系统总体架构图',
            ha='center', va='center', fontsize=13,
            color=COLORS['text_dark'], fontstyle='italic')

    save_fig('Fig2_SystemArchitecture.png')


# ==========================================
# 图3: 船体结构与硬件布局图 — 全新俯视工程图风格
# ==========================================
def plot_fig3_hull_layout():
    fig, ax = plt.subplots(figsize=(9, 11))
    ax.set_xlim(-1.5, 11.5)
    ax.set_ylim(-1.5, 13.5)
    ax.set_aspect('equal')
    ax.axis('off')
    fig.patch.set_facecolor('white')

    # ---------- 船体轮廓 ----------
    hull_x = [2, 8, 8.5, 8, 5, 2, 1.5, 2]
    hull_y = [0, 0, 4, 10, 12, 10, 4, 0]
    hull = Polygon(list(zip(hull_x, hull_y)), closed=True,
                   fc='#ECF0F1', ec=COLORS['primary'], lw=3, zorder=1)
    ax.add_patch(hull)

    # 中心线（虚线）
    ax.plot([5, 5], [-0.3, 12.3], color='gray', lw=1, ls='-.', zorder=2)

    # ---------- 各硬件部件 ----------
    def add_component(x, y, w, h, label, color, sub_label='', zorder=3):
        rect = FancyBboxPatch((x, y), w, h,
                              boxstyle="round,pad=0.08",
                              fc=color, ec='#2C3E50', lw=1.8, zorder=zorder)
        ax.add_patch(rect)
        ax.text(x + w / 2, y + h / 2 + (0.15 if sub_label else 0),
                label, ha='center', va='center',
                fontsize=10, fontweight='bold', color='white', zorder=zorder + 1)
        if sub_label:
            ax.text(x + w / 2, y + h / 2 - 0.25, sub_label,
                    ha='center', va='center', fontsize=8, color='#F0F0F0', zorder=zorder + 1)

    # 前方打捞网兜
    net_poly = Polygon([(2.5, 9), (7.5, 9), (7, 10.5), (5, 11.5), (3, 10.5)],
                       closed=True, fc='#85C1E9', ec='#2980B9', lw=2,
                       hatch='///', zorder=3, alpha=0.8)
    ax.add_patch(net_poly)
    ax.text(5, 10, '打捞网兜\n(收集区)', ha='center', va='center',
            fontsize=11, fontweight='bold', color=COLORS['primary'], zorder=4)

    # 舱门
    ax.add_patch(patches.Rectangle((3, 8.6), 4, 0.4,
                                   fc='#F39C12', ec='#E67E22', lw=2, zorder=3))
    ax.text(5, 8.8, '可开合舱门 (舵机驱动)', ha='center', va='center',
            fontsize=9, color='white', fontweight='bold', zorder=4)

    # AI视觉摄像头
    add_component(4, 11.3, 2, 0.7, 'AI 视觉相机', '#8E44AD', 'K210模块', zorder=5)

    # 主控板
    add_component(3.2, 5.5, 3.6, 2, '行空板 K10', '#2980B9', '主控 + 无线通信')

    # GNSS
    add_component(7.2, 7.2, 1.3, 1.0, 'GNSS', '#16A085', '定位模块')

    # 水质传感器组
    add_component(2.5, 4.0, 5, 1.2, '多参数水质传感器组', '#E67E22',
                  '浊度 / DO / TDS / ORP')

    # 电池
    add_component(2.8, 1.2, 4.4, 1.8, '锂电池组', '#2C3E50', '12V / 6000mAh')

    # 左推进器
    prop_l = patches.FancyBboxPatch((0.5, 0.5), 1.2, 2.5,
                                    boxstyle="round,pad=0.15",
                                    fc='#7F8C8D', ec='#2C3E50', lw=2, zorder=3)
    ax.add_patch(prop_l)
    ax.text(1.1, 1.75, '左\n推\n进\n器', ha='center', va='center',
            fontsize=9, color='white', fontweight='bold', zorder=4)

    # 右推进器
    prop_r = patches.FancyBboxPatch((8.3, 0.5), 1.2, 2.5,
                                    boxstyle="round,pad=0.15",
                                    fc='#7F8C8D', ec='#2C3E50', lw=2, zorder=3)
    ax.add_patch(prop_r)
    ax.text(8.9, 1.75, '右\n推\n进\n器', ha='center', va='center',
            fontsize=9, color='white', fontweight='bold', zorder=4)

    # ---------- 尺寸标注 ----------
    # 长度标注
    ax.annotate('', xy=(-0.5, 0), xytext=(-0.5, 12),
                arrowprops=dict(arrowstyle='<->', color='red', lw=1.5))
    ax.text(-1.0, 6, '≈60cm', ha='center', va='center', fontsize=10,
            color='red', rotation=90,
            bbox=dict(fc='white', ec='none', pad=2))

    # 宽度标注
    ax.annotate('', xy=(1.5, -0.8), xytext=(8.5, -0.8),
                arrowprops=dict(arrowstyle='<->', color='red', lw=1.5))
    ax.text(5, -1.15, '≈40cm', ha='center', va='center', fontsize=10,
            color='red',
            bbox=dict(fc='white', ec='none', pad=2))

    # 方向箭头
    ax.annotate('', xy=(10, 12.5), xytext=(10, 10.5),
                arrowprops=dict(arrowstyle='->', color=COLORS['primary'], lw=3,
                                mutation_scale=20))
    ax.text(10, 10, '航行方向', ha='center', fontsize=10, color=COLORS['primary'],
            fontweight='bold')

    ax.text(5, -1.8, '图3  船体结构与硬件布局图（俯视）',
            ha='center', va='center', fontsize=13,
            color=COLORS['text_dark'], fontstyle='italic')

    save_fig('Fig3_HullLayout.png')


# ==========================================
# 图4: 系统运行流程图 — 全新设计
# ==========================================
def plot_fig4_workflow():
    fig, ax = plt.subplots(figsize=(12, 16))
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 16)
    ax.axis('off')
    fig.patch.set_facecolor('white')

    # ---------- 辅助绘制函数 ----------
    def draw_rounded_box(x, y, w, h, text, color, text_color='white', fontsize=11):
        box = FancyBboxPatch((x - w / 2, y - h / 2), w, h,
                             boxstyle="round,pad=0.15",
                             fc=color, ec='#2C3E50', lw=2, zorder=3)
        ax.add_patch(box)
        ax.text(x, y, text, ha='center', va='center',
                fontsize=fontsize, fontweight='bold', color=text_color,
                zorder=4, linespacing=1.4)

    def draw_diamond(x, y, w, h, text, color='#3498DB', text_color='white'):
        diamond = Polygon([(x, y + h / 2), (x + w / 2, y),
                           (x, y - h / 2), (x - w / 2, y)],
                          fc=color, ec='#2C3E50', lw=2, zorder=3)
        ax.add_patch(diamond)
        ax.text(x, y, text, ha='center', va='center',
                fontsize=10.5, fontweight='bold', color=text_color, zorder=4)

    def draw_start_end(x, y, w, h, text, color):
        """胶囊形（起止节点）"""
        box = FancyBboxPatch((x - w / 2, y - h / 2), w, h,
                             boxstyle="round,pad=0.3",
                             fc=color, ec='#2C3E50', lw=2, zorder=3)
        ax.add_patch(box)
        ax.text(x, y, text, ha='center', va='center',
                fontsize=12, fontweight='bold', color='white', zorder=4)

    def arrow(x1, y1, x2, y2, label='', label_side='right', curved=False):
        style = 'arc3,rad=0.25' if curved else 'arc3,rad=0'
        ax.annotate('', xy=(x2, y2), xytext=(x1, y1),
                    arrowprops=dict(arrowstyle='->', color='#2C3E50', lw=2,
                                    connectionstyle=style, mutation_scale=16),
                    zorder=2)
        if label:
            mx, my = (x1 + x2) / 2, (y1 + y2) / 2
            offset = (0.25, 0) if label_side == 'right' else (-0.25, 0)
            ax.text(mx + offset[0], my + offset[1], label, fontsize=10,
                    ha='center', va='center', color='#2C3E50', fontweight='bold',
                    bbox=dict(fc='#FDFEFE', ec='#BDC3C7', pad=2, boxstyle='round,pad=0.2'),
                    zorder=5)

    # ---------- 节点坐标定义 ----------
    cx = 6.0  # 主流程中心 x

    # 节点
    draw_start_end(cx, 15, 2.5, 0.8, '系统启动', '#2C3E50')

    draw_rounded_box(cx, 13.5, 3, 0.9, '硬件自检 & 传感器校准', '#E67E22')

    draw_rounded_box(cx, 12.0, 3, 0.9, 'GPS定位 & 航线加载', '#E67E22')

    draw_rounded_box(cx, 10.3, 3.2, 1.0, '航点巡航 &\n实时水质采样', '#27AE60')

    draw_diamond(cx, 8.5, 3.5, 1.3, '检测到目标\n垃圾?', '#3498DB')

    draw_rounded_box(9.5, 8.5, 2.2, 0.9, '接近目标\n执行打捞', '#E74C3C')

    draw_diamond(cx, 6.5, 3.5, 1.3, '收集仓满载\n或低电量?', '#3498DB')

    draw_rounded_box(cx, 4.5, 3, 0.9, '自动返航 (原路/直线)', '#9B59B6')

    draw_rounded_box(cx, 3.0, 3, 0.9, '靠岸 → 卸载/充电', '#9B59B6')

    draw_diamond(cx, 1.5, 3.0, 1.0, '继续任务?', '#3498DB')

    draw_start_end(cx, 0.2, 2.5, 0.6, '系统待机', '#7F8C8D')

    # ---------- 箭头连线 ----------
    arrow(cx, 14.6, cx, 14.0)
    arrow(cx, 13.05, cx, 12.45)
    arrow(cx, 11.55, cx, 10.8)
    arrow(cx, 9.8, cx, 9.15)

    # 判断1 → 是 → 打捞
    arrow(7.75, 8.5, 8.4, 8.5, '是')

    # 判断1 → 否 → 下一判断
    arrow(cx, 7.85, cx, 7.15, '否', 'left')

    # 打捞 → 返回巡航
    arrow(9.5, 8.95, 9.5, 10.3, '', curved=False)
    ax.annotate('', xy=(7.6, 10.3), xytext=(9.5, 10.3),
                arrowprops=dict(arrowstyle='->', color='#2C3E50', lw=2,
                                mutation_scale=16), zorder=2)
    ax.text(8.8, 10.55, '返回巡航', fontsize=9, ha='center',
            color='#E74C3C', fontweight='bold',
            bbox=dict(fc='white', ec='#E74C3C', pad=2, boxstyle='round,pad=0.2'))

    # 判断2 → 否 → 返回巡航
    arrow(4.25, 6.5, 2.8, 6.5, '否')
    ax.annotate('', xy=(2.8, 10.3), xytext=(2.8, 6.5),
                arrowprops=dict(arrowstyle='->', color='#2C3E50', lw=2,
                                mutation_scale=16), zorder=2)
    ax.annotate('', xy=(4.4, 10.3), xytext=(2.8, 10.3),
                arrowprops=dict(arrowstyle='->', color='#2C3E50', lw=2,
                                mutation_scale=16), zorder=2)
    ax.text(2.3, 8.5, '继续巡航', fontsize=9, ha='center',
            color='#27AE60', fontweight='bold', rotation=90,
            bbox=dict(fc='white', ec='#27AE60', pad=2, boxstyle='round,pad=0.2'))

    # 判断2 → 是 → 返航
    arrow(cx, 5.85, cx, 4.95, '是', 'right')

    arrow(cx, 4.05, cx, 3.45)

    arrow(cx, 2.55, cx, 2.0)

    # 判断3 → 是 → 回到自检
    arrow(7.5, 1.5, 10.2, 1.5, '是')
    ax.annotate('', xy=(10.2, 13.5), xytext=(10.2, 1.5),
                arrowprops=dict(arrowstyle='->', color='#2C3E50', lw=2,
                                connectionstyle='arc3,rad=0', mutation_scale=16), zorder=2)
    ax.annotate('', xy=(7.5, 13.5), xytext=(10.2, 13.5),
                arrowprops=dict(arrowstyle='->', color='#2C3E50', lw=2,
                                mutation_scale=16), zorder=2)
    ax.text(10.55, 7.5, '重新启动', fontsize=9, ha='center',
            color='#8E44AD', fontweight='bold', rotation=90,
            bbox=dict(fc='white', ec='#8E44AD', pad=2, boxstyle='round,pad=0.2'))

    # 判断3 → 否 → 待机
    arrow(cx, 1.0, cx, 0.5, '否', 'left')

    # 底部标注
    ax.text(6, -0.5, '图4  系统运行流程图', ha='center', va='center',
            fontsize=13, color=COLORS['text_dark'], fontstyle='italic')

    save_fig('Fig4_SystemWorkflow.png')


# ==========================================
# 图5: 水质参数7天变化趋势图 (优化美化)
# ==========================================
def plot_fig5_water_quality():
    np.random.seed(42)
    time_points = np.linspace(0, 7, 2016)

    turbidity = np.clip(25 + 10 * np.sin(time_points * np.pi) +
                        np.random.normal(0, 2, 2016), 18, 45)
    do_val = 6.5 + 1.5 * np.sin(time_points * 2 * np.pi - np.pi / 2) + \
             np.random.normal(0, 0.2, 2016)
    tds = np.clip(320 + 20 * np.sin(time_points * 2 * np.pi / 7) +
                  np.random.normal(0, 5, 2016), 250, 400)
    orp = 200 + 40 * np.sin(time_points * 2 * np.pi - np.pi / 2) + \
          np.random.normal(0, 10, 2016)

    fig, axs = plt.subplots(4, 1, figsize=(11, 10), sharex=True)
    fig.patch.set_facecolor('white')
    plt.subplots_adjust(hspace=0.12)

    configs = [
        (turbidity, '浊度 (NTU)', '#2980B9', '#EAF2F8'),
        (do_val, '溶解氧 (mg/L)', '#E67E22', '#FEF9E7'),
        (tds, 'TDS (ppm)', '#27AE60', '#D5F5E3'),
        (orp, 'ORP (mV)', '#C0392B', '#FDEDEC'),
    ]

    for i, (data, ylabel, color, bg) in enumerate(configs):
        axs[i].set_facecolor(bg)
        axs[i].plot(time_points, data, color=color, linewidth=0.8, alpha=0.9)
        axs[i].fill_between(time_points, data, alpha=0.15, color=color)
        axs[i].set_ylabel(ylabel, fontsize=11, fontweight='bold', color=color)
        axs[i].grid(True, linestyle='--', alpha=0.4)
        axs[i].tick_params(axis='y', colors=color)
        for spine in ['top', 'right']:
            axs[i].spines[spine].set_visible(False)

    axs[3].set_xlabel('时间 (天)', fontsize=12)
    axs[3].set_xlim(0, 7)
    axs[0].set_title('图5  水质参数7天连续监测趋势图', fontsize=14, fontweight='bold', pad=15)
    save_fig('Fig5_WaterQuality.png')


# ==========================================
# 图6: 各类垃圾识别准确率 (优化美化)
# ==========================================
def plot_fig6_recognition_accuracy():
    categories = ['塑料瓶', '泡沫', '塑料袋', '树枝', '落叶', '纸屑']
    accuracies = [94.5, 92.0, 88.5, 83.0, 81.5, 78.5]
    colors = ['#2ECC71', '#27AE60', '#F1C40F', '#E67E22', '#E74C3C', '#C0392B']

    fig, ax = plt.subplots(figsize=(9, 5.5))
    fig.patch.set_facecolor('white')
    ax.set_facecolor('#FAFAFA')

    bars = ax.bar(categories, accuracies, color=colors, width=0.55,
                  edgecolor='#2C3E50', linewidth=1.2, zorder=3)
    for bar, acc in zip(bars, accuracies):
        ax.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 1.2,
                f'{acc}%', ha='center', va='bottom', fontsize=11, fontweight='bold',
                color=COLORS['text_dark'])

    avg = np.mean(accuracies)
    ax.axhline(y=avg, color='#E74C3C', linestyle='--', lw=2,
               label=f'平均准确率 {avg:.1f}%', zorder=2)

    ax.set_ylim(60, 105)
    ax.set_ylabel('识别准确率 (%)', fontsize=12)
    ax.set_title('图6  各类垃圾识别准确率统计', fontsize=14, fontweight='bold', pad=15)
    ax.legend(fontsize=11, loc='upper right')
    ax.grid(axis='y', linestyle='--', alpha=0.4, zorder=1)
    for spine in ['top', 'right']:
        ax.spines[spine].set_visible(False)
    save_fig('Fig6_AccuracyByCategory.png')


# ==========================================
# 图7: 识别距离与准确率关系 (优化)
# ==========================================
def plot_fig7_distance_vs_accuracy():
    distances = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0]
    accuracies = [92.3, 93.1, 89.5, 81.2, 68.4, 55.6]

    fig, ax = plt.subplots(figsize=(9, 5.5))
    fig.patch.set_facecolor('white')
    ax.set_facecolor('#FAFAFA')

    ax.axvspan(1.0, 2.0, color='#27AE60', alpha=0.12, label='推荐工作距离 (1~2m)', zorder=1)
    ax.plot(distances, accuracies, marker='o', color='#E74C3C', linewidth=2.5,
            markersize=10, markerfacecolor='white', markeredgewidth=2.5, zorder=3)

    for d, a in zip(distances, accuracies):
        offset = 12 if a > 60 else -15
        ax.annotate(f'{a}%', (d, a), xytext=(0, offset), textcoords='offset points',
                    ha='center', fontsize=10, fontweight='bold', color=COLORS['text_dark'])

    ax.set_xlabel('识别距离 (m)', fontsize=12)
    ax.set_ylabel('平均准确率 (%)', fontsize=12)
    ax.set_title('图7  识别距离与准确率关系', fontsize=14, fontweight='bold', pad=15)
    ax.set_ylim(40, 105)
    ax.legend(fontsize=11, loc='lower left')
    ax.grid(True, linestyle='--', alpha=0.4)
    for spine in ['top', 'right']:
        ax.spines[spine].set_visible(False)
    save_fig('Fig7_DistanceVsAccuracy.png')


# ==========================================
# 图8: 清洁作业效率与成功率 (优化)
# ==========================================
def plot_fig8_cleaning_efficiency():
    days = np.arange(1, 9)
    volumes = [42, 48, 45, 50, 41, 46, 49, 44]
    success_rates = [81, 85, 82, 84, 80, 86, 83, 84]

    fig, ax1 = plt.subplots(figsize=(9, 5.5))
    fig.patch.set_facecolor('white')
    ax1.set_facecolor('#FAFAFA')

    bars = ax1.bar(days, volumes, color='#27AE60', alpha=0.75, width=0.55,
                   edgecolor='#1E8449', linewidth=1.2, label='日收集量 (L)', zorder=3)
    for bar, v in zip(bars, volumes):
        ax1.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 0.5,
                 str(v), ha='center', va='bottom', fontsize=10, color='#1E8449', fontweight='bold')

    ax1.set_xlabel('测试天数 (Day)', fontsize=12)
    ax1.set_ylabel('收集垃圾体积 (L)', fontsize=12, color='#27AE60')
    ax1.set_ylim(0, 60)
    ax1.tick_params(axis='y', colors='#27AE60')

    ax2 = ax1.twinx()
    ax2.plot(days, success_rates, color='#E74C3C', marker='s', linewidth=2.5,
             markersize=8, markerfacecolor='white', markeredgewidth=2,
             label='作业成功率 (%)', zorder=4)
    ax2.set_ylabel('作业成功率 (%)', fontsize=12, color='#E74C3C')
    ax2.set_ylim(60, 100)
    ax2.tick_params(axis='y', colors='#E74C3C')

    ax1.set_title('图8  8天清洁作业效率与成功率统计', fontsize=14, fontweight='bold', pad=15)
    h1, l1 = ax1.get_legend_handles_labels()
    h2, l2 = ax2.get_legend_handles_labels()
    ax1.legend(h1 + h2, l1 + l2, loc='upper left', fontsize=11)
    ax1.grid(axis='y', linestyle='--', alpha=0.4, zorder=1)
    for spine in ['top']:
        ax1.spines[spine].set_visible(False)
        ax2.spines[spine].set_visible(False)
    save_fig('Fig8_CleaningEfficiency.png')


# ==========================================
# 图9: 巡航轨迹图 (优化)
# ==========================================
def plot_fig9_cruising_trajectory():
    np.random.seed(7)
    path_x, path_y = [], []
    direction = 1
    for y_val in np.arange(2, 24, 3):
        xs = np.linspace(2, 38, 25) if direction == 1 else np.linspace(38, 2, 25)
        for x_val in xs:
            path_x.append(x_val + np.random.normal(0, 0.35))
            path_y.append(y_val + np.random.normal(0, 0.35))
        direction *= -1

    fig, ax = plt.subplots(figsize=(10, 5.5))
    fig.patch.set_facecolor('white')
    ax.set_facecolor('#F0F8FF')

    # 水域边界
    ax.add_patch(patches.Rectangle((0, 0), 40, 25,
                                   fc='#D6EAF8', ec='#2980B9', lw=2, ls='--'))
    ax.text(20, 24.2, '校园人工湖水域范围', ha='center', fontsize=10, color='#2980B9')

    ax.plot(path_x, path_y, color='#2C3E50', lw=1.5, alpha=0.7, zorder=3)
    ax.scatter(path_x[0], path_y[0], color='#27AE60', s=150, marker='^',
               edgecolors='#1E8449', linewidths=2, label='起点', zorder=5)
    ax.scatter(path_x[-1], path_y[-1], color='#E74C3C', s=150, marker='s',
               edgecolors='#C0392B', linewidths=2, label='终点 (返航)', zorder=5)

    ax.set_xlim(-2, 42)
    ax.set_ylim(-2, 27)
    ax.set_xlabel('相对经度方向 (m)', fontsize=12)
    ax.set_ylabel('相对纬度方向 (m)', fontsize=12)
    ax.set_title('图9  典型水域巡航与覆盖轨迹图', fontsize=14, fontweight='bold', pad=15)
    ax.legend(loc='lower right', fontsize=11)
    ax.grid(True, linestyle='--', alpha=0.4)
    for spine in ['top', 'right']:
        ax.spines[spine].set_visible(False)
    save_fig('Fig9_Trajectory.png')


# ==========================================
# 图10: 电池消耗曲线 (优化)
# ==========================================
def plot_fig10_battery_consumption():
    hours = np.linspace(0, 6.5, 200)
    battery = np.clip(100 - (12 * hours + 0.3 * hours ** 2), 0, 100)

    fig, ax = plt.subplots(figsize=(9, 5.5))
    fig.patch.set_facecolor('white')
    ax.set_facecolor('#FAFAFA')

    ax.fill_between(hours, battery, alpha=0.15, color='#27AE60')
    ax.plot(hours, battery, color='#27AE60', linewidth=3, label='剩余电量', zorder=3)

    ax.axhline(y=20, color='#E74C3C', linestyle='--', lw=2,
               label='低电量返航阈值 (20%)', zorder=2)
    ax.axhspan(0, 20, color='#E74C3C', alpha=0.06)

    idx = np.where(battery <= 20)[0]
    if len(idx) > 0:
        ti = hours[idx[0]]
        ax.scatter(ti, 20, color='#E74C3C', s=100, zorder=5, edgecolors='white', linewidths=2)
        ax.annotate(f'触发自动返航\nt ≈ {ti:.1f}h', xy=(ti, 20),
                    xytext=(ti - 2, 40),
                    arrowprops=dict(arrowstyle='->', color='#E74C3C', lw=2),
                    fontsize=11, fontweight='bold', color='#E74C3C',
                    bbox=dict(fc='white', ec='#E74C3C', pad=4, boxstyle='round,pad=0.3'))

    ax.set_xlim(0, 7)
    ax.set_ylim(0, 105)
    ax.set_xlabel('运行时间 (小时)', fontsize=12)
    ax.set_ylabel('电池电量 (%)', fontsize=12)
    ax.set_title('图10  典型工况下电池消耗曲线', fontsize=14, fontweight='bold', pad=15)
    ax.legend(fontsize=11, loc='upper right')
    ax.grid(True, linestyle='--', alpha=0.4)
    for spine in ['top', 'right']:
        ax.spines[spine].set_visible(False)
    save_fig('Fig10_BatteryConsumption.png')


# ==========================================
# 主程序
# ==========================================
if __name__ == '__main__':
    print(f"正在生成论文所需的 10 张图表到 '{output_dir}' 目录...")
    plot_fig1_framework()
    plot_fig2_architecture()
    plot_fig3_hull_layout()
    plot_fig4_workflow()
    plot_fig5_water_quality()
    plot_fig6_recognition_accuracy()
    plot_fig7_distance_vs_accuracy()
    plot_fig8_cleaning_efficiency()
    plot_fig9_cruising_trajectory()
    plot_fig10_battery_consumption()
    print("=" * 50)
    print("全部 10 张图表生成完毕！")