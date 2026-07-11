import matplotlib.pyplot as plt
import numpy as np
import os

# ==========================================
# 全局设置：解决中文显示和负号问题
# ==========================================
plt.rcParams['font.sans-serif'] = ['SimHei', 'Microsoft YaHei', 'Arial Unicode MS', 'Heiti TC']
plt.rcParams['axes.unicode_minus'] = False
plt.rcParams.update({'font.size': 11})

output_dir = "paper_figures"
if not os.path.exists(output_dir):
    os.makedirs(output_dir)

def save_fig(filename):
    plt.savefig(os.path.join(output_dir, filename), dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"已生成: {filename}")

def create_table_figure(data, headers, title, filename, col_widths=None, row_heights=None):
    """创建表格图表"""
    n_rows = len(data) + 1  # +1 for header
    n_cols = len(headers)
    
    # 计算表格尺寸
    if col_widths is None:
        col_widths = [2.0] * n_cols
    if row_heights is None:
        row_heights = [0.6] * n_rows
    
    total_width = sum(col_widths) + 1.0
    total_height = sum(row_heights) + 1.0
    
    fig, ax = plt.subplots(figsize=(total_width, total_height))
    ax.axis('off')
    ax.axis('tight')
    
    # 创建表格
    table = ax.table(
        cellText=[[str(item) for item in row] for row in data],
        colLabels=headers,
        loc='center',
        cellLoc='center',
        colColours=['#4472C4'] * n_cols,
        colWidths=[w/total_width for w in col_widths]
    )
    
    # 设置表格样式
    table.auto_set_font_size(False)
    table.set_fontsize(10)
    table.scale(1, 2)
    
    # 设置表头样式
    for i in range(n_cols):
        table[(0, i)].set_text_props(color='white', fontweight='bold')
        table[(0, i)].set_facecolor('#4472C4')
    
    # 设置数据行样式（交替颜色）
    for i in range(1, n_rows):
        for j in range(n_cols):
            if i % 2 == 0:
                table[(i, j)].set_facecolor('#E7E6E6')
            else:
                table[(i, j)].set_facecolor('#FFFFFF')
            table[(i, j)].set_edgecolor('#4472C4')
    
    # 设置表头边框
    for j in range(n_cols):
        table[(0, j)].set_edgecolor('#2F5597')
    
    plt.title(title, fontsize=14, fontweight='bold', pad=20)
    save_fig(filename)

# ==========================================
# 表1: 调研对象与主要需求统计表
# ==========================================
def plot_table1_survey():
    headers = ['调研对象', '样本数量', '典型场景', '主要痛点', '期望功能', '价格接受区间']
    data = [
        ['中小学校', '3所', '校园景观水体\n(面积500-2000m²)', '人工清理效率低\n学生安全顾虑', '自动巡航、水质监测\n垃圾识别、远程监控', '1000-3000元'],
        ['城市公园', '2个', '景观湖泊/人工池塘\n(面积1000-5000m²)', '人工成本持续投入\n设备进入困难', '自动避障、垃圾收集\n数据可视化', '2000-5000元'],
        ['社区景观', '1个', '社区人工水体\n(面积200-1000m²)', '维护频次不足\n专业人员缺乏', '易操作、低维护\n基础清洁功能', '1000-2500元'],
        ['管理人员访谈', '8人', '综合场景', '预算有限\n安全要求高', '简化操作、稳定运行\n教育展示性', '1500-4000元']
    ]
    create_table_figure(data, headers, '表1 调研对象与主要需求统计表', 'Table1_SurveyRequirements.png',
                       col_widths=[1.5, 1.2, 2.5, 2.0, 2.5, 1.5])

# ==========================================
# 表2: 实验设计与评价指标说明表
# ==========================================
def plot_table2_experiment():
    headers = ['模块', '测试时间', '测试对象/样本', '样本量', '评价指标', '评价目的']
    data = [
        ['水质检测模块', '7天连续监测', '浊度、DO、TDS、ORP', '2016组数据', '数据完整率、相对误差', '验证传感器稳定性与数据可靠性'],
        ['垃圾识别模块', '实验室条件', '塑料瓶、塑料袋、泡沫、\n落叶、树枝、纸屑', '6类×150=900个', '识别准确率、距离敏感性', '评估视觉算法性能与适用距离'],
        ['清洁执行模块', '8天现场测试', '实际漂浮垃圾', '日均6-8小时', '收集量、作业成功率', '验证清洁机构效率与可靠性'],
        ['巡航定位模块', '现场测试', 'GNSS轨迹记录', '多组轨迹数据', '定位精度、覆盖效率', '评估导航能力与作业范围']
    ]
    create_table_figure(data, headers, '表2 实验设计与评价指标说明表', 'Table2_ExperimentDesign.png',
                       col_widths=[1.5, 1.5, 2.5, 1.5, 2.0, 2.5])

# ==========================================
# 表5: 水质等级分级统计表
# ==========================================
def plot_table5_water_quality_grade():
    headers = ['监测天数', '时间段', '浊度范围(NTU)', 'DO范围(mg/L)', '水质等级', '占比']
    data = [
        ['第1-2天', '全天', '18-28', '6.0-7.5', 'Ⅱ类(良)', '28.6%'],
        ['第1-2天', '夜间', '20-25', '7.0-7.5', 'Ⅱ类(良)', '-'],
        ['第3-4天', '全天', '25-38', '5.5-7.0', 'Ⅲ类(中等)', '28.6%'],
        ['第3-4天', '日间', '30-38', '5.5-6.5', 'Ⅲ类(中等)', '-'],
        ['第5-6天', '全天', '32-45', '5.0-6.5', 'Ⅲ类(中等)', '28.6%'],
        ['第5-6天', '降雨后', '38-45', '5.0-5.8', 'Ⅳ类(轻度污染)', '-'],
        ['第7天', '全天', '22-35', '5.8-7.2', 'Ⅲ类(中等)', '14.2%'],
        ['综合', '7天平均', '25.3±8.5', '6.2±0.8', 'Ⅲ类(中等)', '100%']
    ]
    create_table_figure(data, headers, '表5 水质等级分级统计表', 'Table5_WaterQualityGrade.png',
                       col_widths=[1.3, 1.2, 1.8, 1.8, 1.5, 1.0])

# ==========================================
# 表7: 人工清洁、本文系统与商用设备对比表
# ==========================================
def plot_table7_comparison():
    headers = ['对比指标', '人工清洁', '本文系统', '商用无人清洁船']
    data = [
        ['设备成本', '低(工具费用)', '约2000元', '5-50万元'],
        ['适用水域', '灵活但受限', '中小型平静水域\n(500-5000m²)', '大型湖泊、河道\n(>10000m²)'],
        ['载荷能力', '人工搬运', '约5-8L/次', '50-200L/次'],
        ['维护难度', '低', '中等(需定期维护)', '较高(需专业维护)'],
        ['作业效率', '100-200m²/h', '800-1000m²/h', '2000-5000m²/h'],
        ['识别能力', '人工目视', 'AI识别(86.7%)', '多传感器融合'],
        ['部署要求', '无需部署', '简单部署', '专业部署调试'],
        ['连续作业', '受人员限制', '6小时/次', '8-12小时/次'],
        ['数据记录', '人工记录', '自动上传云端', '专业数据平台'],
        ['适用场景', '应急清理', '日常巡检维护', '大规模专业清洁']
    ]
    create_table_figure(data, headers, '表7 人工清洁、本文系统与商用设备对比表', 'Table7_Comparison.png',
                       col_widths=[2.0, 2.5, 2.5, 2.5])

# ==========================================
# 批量执行
# ==========================================
if __name__ == '__main__':
    print(f"正在生成论文所需的表格图表到 '{output_dir}' 目录...")
    plot_table1_survey()
    plot_table2_experiment()
    plot_table5_water_quality_grade()
    plot_table7_comparison()
    print("全部表格生成完毕！")
