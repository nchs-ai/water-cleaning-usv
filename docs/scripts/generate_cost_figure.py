import matplotlib.pyplot as plt
import numpy as np

# 设置中文字体
plt.rcParams['font.sans-serif'] = ['SimHei']
plt.rcParams['axes.unicode_minus'] = False

# 外层数据（主要模块）
main_categories = ['水质监测', 'AI识别', '主控系统', '推进动力', '其他']
main_costs = [865, 330, 250, 250, 210]
main_colors = ['#E74C3C', '#3498DB', '#9B59B6', '#2ECC71', '#95A5A6']

# 内层数据（水质监测模块细分）
sub_categories = [
    '浊度传感器', '溶解氧传感器', 'TDS传感器', 'ORP传感器',  # 水质监测
    'HuskyLens',  # AI识别
    '行空板K10', '扩展板',  # 主控
    '电机×2', '驱动板', '超声波',  # 推进
    'GNSS', '舵机', '网兜', 'LED'  # 其他
]

sub_costs = [
    100, 500, 65, 200,  # 水质监测
    330,  # AI识别
    200, 50,  # 主控
    90, 30, 130,  # 推进
    100, 40, 50, 20  # 其他
]

sub_colors = [
    '#E74C3C', '#C0392B', '#A93226', '#922B21',  # 水质（红色系）
    '#3498DB',  # AI（蓝色）
    '#9B59B6', '#8E44AD',  # 主控（紫色系）
    '#2ECC71', '#27AE60', '#229954',  # 推进（绿色系）
    '#F39C12', '#1ABC9C', '#16A085', '#95A5A6'  # 其他（混合色）
]

# 创建图形
fig, ax = plt.subplots(figsize=(14, 10), dpi=300)

# 外层饼图
size = 0.3
wedges1, texts1, autotexts1 = ax.pie(
    main_costs,
    radius=1,
    colors=main_colors,
    labels=main_categories,
    autopct='%1.1f%%',
    pctdistance=0.85,
    wedgeprops=dict(width=size, edgecolor='white', linewidth=2),
    textprops={'fontsize': 12, 'weight': 'bold'}
)

# 内层饼图
wedges2, texts2, autotexts2 = ax.pie(
    sub_costs,
    radius=1-size,
    colors=sub_colors,
    labels=sub_categories,
    autopct='%1.0f',
    pctdistance=0.75,
    labeldistance=0.5,
    wedgeprops=dict(width=size, edgecolor='white', linewidth=1),
    textprops={'fontsize': 8}
)

# 设置标题
ax.set_title(
    '硬件成本详细构成（双层饼图）\n总成本: ¥1905',
    fontsize=16,
    weight='bold',
    pad=20
)

ax.axis('equal')
plt.tight_layout()
plt.savefig('paper_figures/Fig_HardwareCost_Detailed.png', dpi=300, bbox_inches='tight')
plt.show()