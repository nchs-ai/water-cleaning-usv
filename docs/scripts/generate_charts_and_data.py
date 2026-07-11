#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
无废智能巡航清洁小船 - 可视化图表与模拟数据生成器
使用Mermaid、ECharts、Matplotlib生成各类图表
"""

import json
import random
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from pathlib import Path
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
import seaborn as sns

# 设置中文字体
plt.rcParams['font.sans-serif'] = ['SimHei', 'DejaVu Sans']
plt.rcParams['axes.unicode_minus'] = False

# 输出目录
OUTPUT_DIR = Path("C:/Users/创客2/Desktop/水科技/document/modules/charts_output")
OUTPUT_DIR.mkdir(exist_ok=True)

# 设置随机种子以确保可重复性
np.random.seed(42)
random.seed(42)


class DataGenerator:
    """科学模拟数据生成器"""
    
    @staticmethod
    def generate_water_quality_data(days=7, samples_per_day=288):
        """
        生成水质监测数据
        - 288 samples/day = 每5分钟一次
        - 模拟真实水质变化规律（昼夜变化、污染事件）
        """
        data = []
        base_time = datetime(2026, 3, 10, 0, 0, 0)
        
        for day in range(days):
            for sample in range(samples_per_day):
                current_time = base_time + timedelta(days=day, minutes=sample*5)
                hour = current_time.hour
                
                # 基础值（考虑昼夜变化）
                # 浊度：白天活动多，浊度较高
                base_turbidity = 15 + 10 * np.sin((hour - 6) * np.pi / 12) ** 2
                
                # 溶解氧：白天光合作用强，溶解氧高；夜间低
                base_do = 7.5 - 1.5 * np.cos((hour - 6) * np.pi / 12)
                
                # TDS：相对稳定，缓慢上升
                base_tds = 250 + day * 5 + random.gauss(0, 10)
                
                # ORP：与溶解氧相关
                base_orp = 180 - 30 * np.cos((hour - 6) * np.pi / 12)
                
                # 添加随机噪声和污染事件
                # 第3-4天模拟污染事件
                pollution_factor = 1.0
                if day == 3 and 10 <= hour <= 16:
                    pollution_factor = 1.5 + 0.5 * np.sin((hour - 10) * np.pi / 6)
                
                # 添加高斯噪声
                turbidity = max(0, base_turbidity * pollution_factor + random.gauss(0, 2))
                dissolved_oxygen = max(0, min(20, base_do + random.gauss(0, 0.3)))
                tds = max(0, base_tds + random.gauss(0, 5))
                orp = base_orp + random.gauss(0, 10)
                
                # 计算水质等级
                water_quality_level = DataGenerator.calculate_water_quality_level(
                    turbidity, dissolved_oxygen, tds, orp
                )
                
                data.append({
                    'timestamp': current_time.strftime('%Y-%m-%d %H:%M:%S'),
                    'date': current_time.strftime('%Y-%m-%d'),
                    'hour': hour,
                    'turbidity_ntu': round(turbidity, 2),
                    'dissolved_oxygen_mgl': round(dissolved_oxygen, 2),
                    'tds_ppm': round(tds, 2),
                    'orp_mv': round(orp, 2),
                    'water_quality_level': water_quality_level,
                    'day': day + 1
                })
        
        return pd.DataFrame(data)
    
    @staticmethod
    def calculate_water_quality_level(turbidity, do, tds, orp):
        """计算水质等级"""
        score = 0
        
        # 浊度评分 (0-10: 优秀, 10-25: 良好, 25-50: 轻度污染, >50: 中度污染)
        if turbidity <= 10:
            score += 25
        elif turbidity <= 25:
            score += 20
        elif turbidity <= 50:
            score += 10
        else:
            score += 5
        
        # 溶解氧评分 (>7.5: 优秀, 6-7.5: 良好, 4-6: 轻度污染, <4: 中度污染)
        if do >= 7.5:
            score += 25
        elif do >= 6:
            score += 20
        elif do >= 4:
            score += 10
        else:
            score += 5
        
        # TDS评分 (<100: 优秀, 100-300: 良好, 300-500: 轻度污染, >500: 中度污染)
        if tds <= 100:
            score += 25
        elif tds <= 300:
            score += 20
        elif tds <= 500:
            score += 10
        else:
            score += 5
        
        # ORP评分 (>200: 优秀, 150-200: 良好, 100-150: 轻度污染, <100: 中度污染)
        if orp >= 200:
            score += 25
        elif orp >= 150:
            score += 20
        elif orp >= 100:
            score += 10
        else:
            score += 5
        
        # 根据总分确定等级
        if score >= 90:
            return 1  # I类 - 清洁
        elif score >= 75:
            return 2  # II类 - 良好
        elif score >= 50:
            return 3  # III类 - 轻度污染
        elif score >= 25:
            return 4  # IV类 - 中度污染
        else:
            return 5  # V类 - 重度污染
    
    @staticmethod
    def generate_garbage_recognition_data(total_samples=1000):
        """生成垃圾识别数据"""
        garbage_types = ['塑料瓶', '塑料袋', '落叶', '树枝', '泡沫', '纸屑', '其他']
        type_weights = [0.25, 0.20, 0.20, 0.15, 0.10, 0.07, 0.03]
        
        data = []
        base_time = datetime(2026, 3, 10, 8, 0, 0)
        
        for i in range(total_samples):
            # 随机时间（工作时间更密集）
            time_offset = timedelta(
                days=random.randint(0, 7),
                hours=random.gauss(12, 4),  # 以中午为中心
                minutes=random.randint(0, 59)
            )
            timestamp = base_time + time_offset
            
            # 随机垃圾类型
            garbage_type = np.random.choice(garbage_types, p=type_weights)
            
            # 识别距离（0.5-3米，集中在1-2米）
            distance = np.random.exponential(0.8) + 0.5
            distance = min(3.0, max(0.5, distance))
            
            # 识别准确率（受距离影响）
            base_accuracy = {
                '塑料瓶': 0.92, '塑料袋': 0.86, '落叶': 0.88,
                '树枝': 0.90, '泡沫': 0.94, '纸屑': 0.80, '其他': 0.72
            }
            distance_factor = 1 - 0.1 * (distance - 1)
            accuracy = base_accuracy[garbage_type] * distance_factor + random.gauss(0, 0.02)
            accuracy = min(0.99, max(0.5, accuracy))
            
            # 置信度（与准确率相关）
            confidence = accuracy * 0.9 + random.gauss(0, 0.05)
            confidence = min(0.99, max(0.5, confidence))
            
            # 是否成功识别
            is_success = random.random() < accuracy
            
            # 处理时间（毫秒）
            processing_time = random.gauss(30, 5) if is_success else random.gauss(45, 10)
            processing_time = max(10, processing_time)
            
            data.append({
                'id': f'G{i+1:04d}',
                'timestamp': timestamp.strftime('%Y-%m-%d %H:%M:%S'),
                'garbage_type': garbage_type,
                'distance_m': round(distance, 2),
                'accuracy': round(accuracy, 3),
                'confidence': round(confidence, 3),
                'is_success': is_success,
                'processing_time_ms': round(processing_time, 1)
            })
        
        return pd.DataFrame(data)
    
    @staticmethod
    def generate_cleaning_operation_data():
        """生成清洁作业数据"""
        data = []
        base_time = datetime(2026, 3, 10, 8, 0, 0)
        
        # 模拟8天的工作数据
        for day in range(8):
            daily_start = base_time + timedelta(days=day)
            
            # 每天工作约6-8小时
            work_hours = random.randint(6, 8)
            
            # 生成该天的清洁记录
            current_time = daily_start
            garbage_collected = 0
            
            while garbage_collected < 40:  # 每天最多清理40次
                # 间隔时间（5-15分钟）
                interval = random.randint(5, 15)
                current_time += timedelta(minutes=interval)
                
                # 单次收集量（4-8升）
                volume = random.gauss(6.5, 1)
                volume = max(4, min(8, volume))
                
                # 成功率
                success_rate = 0.83 + random.gauss(0, 0.05)
                is_success = random.random() < success_rate
                
                # 电池消耗
                battery_drain = interval * 0.15 + random.gauss(0, 0.5)
                
                data.append({
                    'date': (daily_start + timedelta(days=day)).strftime('%Y-%m-%d'),
                    'timestamp': current_time.strftime('%Y-%m-%d %H:%M:%S'),
                    'operation_id': f'OP{day+1:02d}{garbage_collected+1:03d}',
                    'volume_l': round(volume, 2),
                    'is_success': is_success,
                    'battery_drain_percent': round(battery_drain, 2),
                    'day': day + 1
                })
                
                garbage_collected += 1
                
                # 检查是否满载（每6-8次）
                if garbage_collected % random.randint(6, 8) == 0:
                    # 返航卸载时间
                    current_time += timedelta(minutes=10)
        
        return pd.DataFrame(data)
    
    @staticmethod
    def generate_gps_track_data():
        """生成GPS轨迹数据"""
        # 模拟一个公园水域的轨迹
        # 中心点：121.4737, 31.2304
        center_lat, center_lng = 31.2304, 121.4737
        
        data = []
        base_time = datetime(2026, 3, 10, 8, 0, 0)
        
        # 生成螺旋形清扫轨迹
        num_points = 500
        for i in range(num_points):
            t = i / num_points * 4 * np.pi  # 2圈
            
            # 螺旋轨迹
            radius = 0.0005 * (1 + t / (4 * np.pi))
            lat = center_lat + radius * np.cos(t) + random.gauss(0, 0.00002)
            lng = center_lng + radius * np.sin(t) + random.gauss(0, 0.00002)
            
            timestamp = base_time + timedelta(minutes=i * 2)
            
            data.append({
                'timestamp': timestamp.strftime('%Y-%m-%d %H:%M:%S'),
                'latitude': round(lat, 6),
                'longitude': round(lng, 6),
                'sequence': i + 1
            })
        
        return pd.DataFrame(data)
    
    @staticmethod
    def generate_comparison_data():
        """生成实施前后对比数据"""
        comparison_data = {
            '水质监测': {
                'metrics': ['采样频率(次/天)', '数据延迟(分钟)', '人工成本(元/天)', '数据完整率(%)'],
                'before': [2, 1440, 200, 15],
                'after': [288, 0.5, 20, 99.8],
                'improvement': ['14400%', '99.97%', '90%', '565%']
            },
            '垃圾清理': {
                'metrics': ['作业效率(m²/h)', '人员需求(人)', '危险系数', '日均作业时长(小时)'],
                'before': [200, 2.5, 0.8, 4],
                'after': [800, 0, 0.05, 16],
                'improvement': ['300%', '100%', '94%', '300%']
            },
            '垃圾识别': {
                'metrics': ['识别准确率(%)', '响应时间(ms)', '多目标处理(个)', '夜间工作能力'],
                'before': [68, 5000, 1, 0],
                'after': [86.7, 33, 5, 1],
                'improvement': ['27%', '99.3%', '400%', '新增']
            },
            '数据管理': {
                'metrics': ['查询时间(分钟)', '报表生成(小时)', '可视化程度', '实时告警'],
                'before': [30, 4, 1, 0],
                'after': [0.5, 0.1, 5, 1],
                'improvement': ['98%', '97%', '400%', '新增']
            }
        }
        return comparison_data


class ChartGenerator:
    """图表生成器"""
    
    def __init__(self):
        self.output_dir = OUTPUT_DIR
        self.data_gen = DataGenerator()
    
    def generate_all_charts(self):
        """生成所有图表"""
        print("开始生成模拟数据...")
        
        # 生成数据
        water_quality_df = self.data_gen.generate_water_quality_data()
        garbage_df = self.data_gen.generate_garbage_recognition_data()
        cleaning_df = self.data_gen.generate_cleaning_operation_data()
        gps_df = self.data_gen.generate_gps_track_data()
        comparison_data = self.data_gen.generate_comparison_data()
        
        # 保存原始数据
        water_quality_df.to_csv(self.output_dir / 'water_quality_data.csv', index=False)
        garbage_df.to_csv(self.output_dir / 'garbage_recognition_data.csv', index=False)
        cleaning_df.to_csv(self.output_dir / 'cleaning_operation_data.csv', index=False)
        gps_df.to_csv(self.output_dir / 'gps_track_data.csv', index=False)
        
        with open(self.output_dir / 'comparison_data.json', 'w', encoding='utf-8') as f:
            json.dump(comparison_data, f, ensure_ascii=False, indent=2)
        
        print("数据生成完成，开始生成图表...")
        
        # 生成各类图表
        self.plot_water_quality_trends(water_quality_df)
        self.plot_water_quality_heatmap(water_quality_df)
        self.plot_garbage_distribution(garbage_df)
        self.plot_garbage_accuracy_by_distance(garbage_df)
        self.plot_cleaning_efficiency(cleaning_df)
        self.plot_battery_consumption(cleaning_df)
        self.plot_gps_track(gps_df)
        self.plot_comparison_radar(comparison_data)
        self.plot_system_architecture()
        self.plot_module_flowchart()
        
        # 生成Mermaid图表
        self.generate_mermaid_charts()
        
        # 生成ECharts配置
        self.generate_echarts_configs(water_quality_df, garbage_df, cleaning_df)
        
        print(f"\n所有图表已生成到: {self.output_dir}")
    
    def plot_water_quality_trends(self, df):
        """水质趋势图"""
        fig, axes = plt.subplots(2, 2, figsize=(14, 10))
        fig.suptitle('水质参数7天变化趋势', fontsize=16, fontweight='bold')
        
        params = [
            ('turbidity_ntu', '浊度 (NTU)', axes[0, 0]),
            ('dissolved_oxygen_mgl', '溶解氧 (mg/L)', axes[0, 1]),
            ('tds_ppm', 'TDS (ppm)', axes[1, 0]),
            ('orp_mv', 'ORP (mV)', axes[1, 1])
        ]
        
        colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4']
        
        for (param, label, ax), color in zip(params, colors):
            # 按天计算平均值
            daily_avg = df.groupby('date')[param].mean()
            daily_max = df.groupby('date')[param].max()
            daily_min = df.groupby('date')[param].min()
            
            x = range(len(daily_avg))
            dates = daily_avg.index
            
            # 绘制平均线
            ax.plot(x, daily_avg.values, 'o-', color=color, linewidth=2, label='平均值')
            ax.fill_between(x, daily_min.values, daily_max.values, alpha=0.3, color=color, label='范围')
            
            ax.set_xlabel('日期', fontsize=10)
            ax.set_ylabel(label, fontsize=10)
            ax.set_title(label, fontsize=12, fontweight='bold')
            ax.set_xticks(x)
            ax.set_xticklabels([d[5:] for d in dates], rotation=45)
            ax.legend(loc='best')
            ax.grid(True, alpha=0.3)
        
        plt.tight_layout()
        plt.savefig(self.output_dir / 'water_quality_trends.png', dpi=300, bbox_inches='tight')
        plt.close()
        print("[OK] 水质趋势图已生成")
    
    def plot_water_quality_heatmap(self, df):
        """水质热力图（按小时和日期）"""
        # 创建透视表
        pivot_data = df.pivot_table(
            values='turbidity_ntu',
            index='hour',
            columns='date',
            aggfunc='mean'
        )
        
        fig, ax = plt.subplots(figsize=(12, 8))
        
        sns.heatmap(
            pivot_data,
            cmap='RdYlGn_r',
            annot=True,
            fmt='.1f',
            cbar_kws={'label': '浊度 (NTU)'},
            ax=ax
        )
        
        ax.set_title('水质浊度时空分布热力图', fontsize=14, fontweight='bold')
        ax.set_xlabel('日期', fontsize=12)
        ax.set_ylabel('小时', fontsize=12)
        
        plt.tight_layout()
        plt.savefig(self.output_dir / 'water_quality_heatmap.png', dpi=300, bbox_inches='tight')
        plt.close()
        print("[OK] 水质热力图已生成")
    
    def plot_garbage_distribution(self, df):
        """垃圾类型分布图"""
        fig, axes = plt.subplots(1, 2, figsize=(14, 6))
        
        # 饼图
        type_counts = df['garbage_type'].value_counts()
        colors = plt.cm.Set3(np.linspace(0, 1, len(type_counts)))
        
        axes[0].pie(
            type_counts.values,
            labels=type_counts.index,
            autopct='%1.1f%%',
            colors=colors,
            startangle=90
        )
        axes[0].set_title('垃圾类型分布', fontsize=14, fontweight='bold')
        
        # 柱状图（识别准确率）
        accuracy_by_type = df.groupby('garbage_type')['is_success'].mean() * 100
        accuracy_by_type = accuracy_by_type.sort_values(ascending=True)
        
        bars = axes[1].barh(
            accuracy_by_type.index,
            accuracy_by_type.values,
            color=plt.cm.viridis(np.linspace(0.2, 0.8, len(accuracy_by_type)))
        )
        
        # 添加数值标签
        for i, (bar, val) in enumerate(zip(bars, accuracy_by_type.values)):
            axes[1].text(val + 1, i, f'{val:.1f}%', va='center', fontsize=9)
        
        axes[1].set_xlabel('识别准确率 (%)', fontsize=12)
        axes[1].set_title('各类型垃圾识别准确率', fontsize=14, fontweight='bold')
        axes[1].set_xlim(0, 100)
        
        plt.tight_layout()
        plt.savefig(self.output_dir / 'garbage_distribution.png', dpi=300, bbox_inches='tight')
        plt.close()
        print("[OK] 垃圾分布图已生成")
    
    def plot_garbage_accuracy_by_distance(self, df):
        """不同距离下的识别准确率"""
        # 按距离分组
        df['distance_group'] = pd.cut(df['distance_m'], 
                                       bins=[0, 1, 1.5, 2, 2.5, 3],
                                       labels=['0-1m', '1-1.5m', '1.5-2m', '2-2.5m', '2.5-3m'])
        
        accuracy_by_distance = df.groupby('distance_group')['is_success'].mean() * 100
        count_by_distance = df.groupby('distance_group').size()
        
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 5))
        
        # 准确率
        bars1 = ax1.bar(accuracy_by_distance.index, accuracy_by_distance.values, 
                        color='#3498db', alpha=0.8)
        ax1.set_ylabel('识别准确率 (%)', fontsize=12)
        ax1.set_xlabel('距离范围', fontsize=12)
        ax1.set_title('不同距离下的识别准确率', fontsize=14, fontweight='bold')
        ax1.set_ylim(0, 100)
        
        for bar, val in zip(bars1, accuracy_by_distance.values):
            height = bar.get_height()
            ax1.text(bar.get_x() + bar.get_width()/2., height,
                    f'{val:.1f}%', ha='center', va='bottom')
        
        # 样本数量
        bars2 = ax2.bar(count_by_distance.index, count_by_distance.values, 
                        color='#e74c3c', alpha=0.8)
        ax2.set_ylabel('样本数量', fontsize=12)
        ax2.set_xlabel('距离范围', fontsize=12)
        ax2.set_title('各距离段样本分布', fontsize=14, fontweight='bold')
        
        for bar, val in zip(bars2, count_by_distance.values):
            height = bar.get_height()
            ax2.text(bar.get_x() + bar.get_width()/2., height,
                    f'{val}', ha='center', va='bottom')
        
        plt.tight_layout()
        plt.savefig(self.output_dir / 'garbage_accuracy_distance.png', dpi=300, bbox_inches='tight')
        plt.close()
        print("[OK] 距离-准确率图已生成")
    
    def plot_cleaning_efficiency(self, df):
        """清洁效率图"""
        # 按天统计
        daily_stats = df.groupby('day').agg({
            'volume_l': ['sum', 'count', 'mean'],
            'is_success': 'mean'
        }).reset_index()
        
        daily_stats.columns = ['day', 'total_volume', 'operation_count', 'avg_volume', 'success_rate']
        daily_stats['success_rate'] *= 100
        
        fig, axes = plt.subplots(2, 2, figsize=(14, 10))
        fig.suptitle('清洁作业效率分析', fontsize=16, fontweight='bold')
        
        # 日收集量
        axes[0, 0].bar(daily_stats['day'], daily_stats['total_volume'], 
                       color='#2ecc71', alpha=0.8)
        axes[0, 0].set_xlabel('天数', fontsize=10)
        axes[0, 0].set_ylabel('总收集量 (L)', fontsize=10)
        axes[0, 0].set_title('每日垃圾收集总量', fontsize=12, fontweight='bold')
        axes[0, 0].grid(True, alpha=0.3)
        
        # 作业次数
        axes[0, 1].plot(daily_stats['day'], daily_stats['operation_count'], 
                        'o-', color='#3498db', linewidth=2, markersize=8)
        axes[0, 1].set_xlabel('天数', fontsize=10)
        axes[0, 1].set_ylabel('作业次数', fontsize=10)
        axes[0, 1].set_title('每日清洁作业次数', fontsize=12, fontweight='bold')
        axes[0, 1].grid(True, alpha=0.3)
        
        # 单次平均量
        axes[1, 0].bar(daily_stats['day'], daily_stats['avg_volume'], 
                       color='#9b59b6', alpha=0.8)
        axes[1, 0].set_xlabel('天数', fontsize=10)
        axes[1, 0].set_ylabel('平均收集量 (L)', fontsize=10)
        axes[1, 0].set_title('单次作业平均收集量', fontsize=12, fontweight='bold')
        axes[1, 0].grid(True, alpha=0.3)
        
        # 成功率
        axes[1, 1].plot(daily_stats['day'], daily_stats['success_rate'], 
                        's-', color='#e74c3c', linewidth=2, markersize=8)
        axes[1, 1].set_xlabel('天数', fontsize=10)
        axes[1, 1].set_ylabel('成功率 (%)', fontsize=10)
        axes[1, 1].set_title('每日清洁成功率', fontsize=12, fontweight='bold')
        axes[1, 1].set_ylim(70, 100)
        axes[1, 1].grid(True, alpha=0.3)
        
        plt.tight_layout()
        plt.savefig(self.output_dir / 'cleaning_efficiency.png', dpi=300, bbox_inches='tight')
        plt.close()
        print("[OK] 清洁效率图已生成")
    
    def plot_battery_consumption(self, df):
        """电池消耗曲线"""
        # 计算累计电池消耗
        df_sorted = df.sort_values('timestamp')
        df_sorted['battery_remaining'] = 100 - df_sorted['battery_drain_percent'].cumsum()
        df_sorted['battery_remaining'] = df_sorted['battery_remaining'].clip(lower=0)
        
        fig, ax = plt.subplots(figsize=(12, 6))
        
        # 绘制电池曲线
        ax.fill_between(range(len(df_sorted)), 0, df_sorted['battery_remaining'], 
                        alpha=0.3, color='#3498db')
        ax.plot(df_sorted['battery_remaining'], color='#2980b9', linewidth=2)
        
        # 添加低电量警戒线
        ax.axhline(y=20, color='red', linestyle='--', linewidth=2, label='低电量警告 (20%)')
        
        ax.set_xlabel('作业次数', fontsize=12)
        ax.set_ylabel('剩余电量 (%)', fontsize=12)
        ax.set_title('电池消耗曲线', fontsize=14, fontweight='bold')
        ax.legend()
        ax.grid(True, alpha=0.3)
        ax.set_ylim(0, 105)
        
        plt.tight_layout()
        plt.savefig(self.output_dir / 'battery_consumption.png', dpi=300, bbox_inches='tight')
        plt.close()
        print("[OK] 电池消耗图已生成")
    
    def plot_gps_track(self, df):
        """GPS轨迹图"""
        fig, ax = plt.subplots(figsize=(10, 10))
        
        # 绘制轨迹
        scatter = ax.scatter(df['longitude'], df['latitude'], 
                            c=df['sequence'], cmap='viridis', 
                            s=10, alpha=0.6)
        
        # 添加起点和终点标记
        ax.scatter(df['longitude'].iloc[0], df['latitude'].iloc[0], 
                  color='green', s=200, marker='o', label='起点', edgecolors='black', linewidths=2)
        ax.scatter(df['longitude'].iloc[-1], df['latitude'].iloc[-1], 
                  color='red', s=200, marker='s', label='终点', edgecolors='black', linewidths=2)
        
        # 添加颜色条
        cbar = plt.colorbar(scatter, ax=ax)
        cbar.set_label('时间序列', fontsize=10)
        
        ax.set_xlabel('经度', fontsize=12)
        ax.set_ylabel('纬度', fontsize=12)
        ax.set_title('清洁船巡航轨迹', fontsize=14, fontweight='bold')
        ax.legend()
        ax.grid(True, alpha=0.3)
        ax.set_aspect('equal')
        
        plt.tight_layout()
        plt.savefig(self.output_dir / 'gps_track.png', dpi=300, bbox_inches='tight')
        plt.close()
        print("[OK] GPS轨迹图已生成")
    
    def plot_comparison_radar(self, comparison_data):
        """实施前后对比雷达图"""
        categories = list(comparison_data.keys())
        
        fig, axes = plt.subplots(2, 2, figsize=(14, 14), subplot_kw=dict(projection='polar'))
        axes = axes.flatten()
        
        for idx, (category, data) in enumerate(comparison_data.items()):
            ax = axes[idx]
            
            # 归一化数据（用于雷达图显示）
            before_norm = np.array(data['before']) / np.array(data['after'])
            after_norm = np.ones(len(data['after']))
            
            # 角度
            angles = np.linspace(0, 2 * np.pi, len(data['metrics']), endpoint=False).tolist()
            angles += angles[:1]  # 闭合
            
            before_norm = np.concatenate((before_norm, [before_norm[0]]))
            after_norm = np.concatenate((after_norm, [after_norm[0]]))
            
            # 绘制
            ax.plot(angles, before_norm, 'o-', linewidth=2, label='实施前', color='#e74c3c')
            ax.fill(angles, before_norm, alpha=0.25, color='#e74c3c')
            ax.plot(angles, after_norm, 'o-', linewidth=2, label='实施后', color='#2ecc71')
            ax.fill(angles, after_norm, alpha=0.25, color='#2ecc71')
            
            ax.set_xticks(angles[:-1])
            ax.set_xticklabels(data['metrics'], fontsize=8)
            ax.set_ylim(0, max(before_norm.max(), 1.2))
            ax.set_title(f'{category}对比', fontsize=12, fontweight='bold', pad=20)
            ax.legend(loc='upper right', bbox_to_anchor=(1.3, 1.1))
            ax.grid(True)
        
        plt.tight_layout()
        plt.savefig(self.output_dir / 'comparison_radar.png', dpi=300, bbox_inches='tight')
        plt.close()
        print("[OK] 对比雷达图已生成")
    
    def plot_system_architecture(self):
        """系统架构图"""
        fig, ax = plt.subplots(figsize=(16, 12))
        ax.set_xlim(0, 16)
        ax.set_ylim(0, 12)
        ax.axis('off')
        
        # 标题
        ax.text(8, 11.5, '无废智能巡航清洁小船 - 系统架构图', 
                ha='center', fontsize=18, fontweight='bold')
        
        # 定义模块位置和颜色
        modules = {
            '主控系统\n(行空板K10)': {'pos': (8, 9), 'color': '#3498db', 'size': (3, 1.2)},
            '水质检测\n模块': {'pos': (2, 6.5), 'color': '#2ecc71', 'size': (2.5, 1)},
            '垃圾识别\n模块': {'pos': (5.5, 6.5), 'color': '#e74c3c', 'size': (2.5, 1)},
            '清洁打捞\n模块': {'pos': (9, 6.5), 'color': '#f39c12', 'size': (2.5, 1)},
            '导航定位\n模块': {'pos': (12.5, 6.5), 'color': '#9b59b6', 'size': (2.5, 1)},
            '传感器层': {'pos': (2, 3.5), 'color': '#1abc9c', 'size': (2.5, 1)},
            'AI视觉': {'pos': (5.5, 3.5), 'color': '#e67e22', 'size': (2.5, 1)},
            '执行机构': {'pos': (9, 3.5), 'color': '#34495e', 'size': (2.5, 1)},
            '通信定位': {'pos': (12.5, 3.5), 'color': '#16a085', 'size': (2.5, 1)},
        }
        
        # 绘制模块
        for name, info in modules.items():
            rect = FancyBboxPatch(
                (info['pos'][0] - info['size'][0]/2, info['pos'][1] - info['size'][1]/2),
                info['size'][0], info['size'][1],
                boxstyle="round,pad=0.1",
                facecolor=info['color'],
                edgecolor='black',
                linewidth=2,
                alpha=0.8
            )
            ax.add_patch(rect)
            ax.text(info['pos'][0], info['pos'][1], name,
                   ha='center', va='center', fontsize=10, fontweight='bold', color='white')
        
        # 绘制连接线
        connections = [
            ((8, 8.4), (2, 7)),
            ((8, 8.4), (5.5, 7)),
            ((8, 8.4), (9, 7)),
            ((8, 8.4), (12.5, 7)),
            ((2, 6), (2, 4)),
            ((5.5, 6), (5.5, 4)),
            ((9, 6), (9, 4)),
            ((12.5, 6), (12.5, 4)),
        ]
        
        for start, end in connections:
            arrow = FancyArrowPatch(start, end,
                                   arrowstyle='->',
                                   mutation_scale=20,
                                   linewidth=2,
                                   color='#7f8c8d',
                                   alpha=0.6)
            ax.add_patch(arrow)
        
        # 添加图例说明
        legend_y = 1.5
        ax.text(8, legend_y, '数据流  ————►   控制流  - - - ►', 
                ha='center', fontsize=10, style='italic')
        
        plt.tight_layout()
        plt.savefig(self.output_dir / 'system_architecture.png', dpi=300, bbox_inches='tight')
        plt.close()
        print("[OK] 系统架构图已生成")
    
    def plot_module_flowchart(self):
        """模块流程图"""
        fig, ax = plt.subplots(figsize=(14, 10))
        ax.set_xlim(0, 14)
        ax.set_ylim(0, 10)
        ax.axis('off')
        
        ax.text(7, 9.5, '清洁作业流程图', ha='center', fontsize=16, fontweight='bold')
        
        # 流程节点
        flow_nodes = [
            {'text': '开始', 'pos': (7, 8.5), 'shape': 'oval', 'color': '#2ecc71'},
            {'text': '视觉扫描\n检测垃圾', 'pos': (7, 7.2), 'shape': 'rect', 'color': '#3498db'},
            {'text': '发现垃圾?', 'pos': (7, 5.8), 'shape': 'diamond', 'color': '#f39c12'},
            {'text': '路径规划\n避障移动', 'pos': (4, 4.5), 'shape': 'rect', 'color': '#9b59b6'},
            {'text': '执行打捞', 'pos': (4, 3.2), 'shape': 'rect', 'color': '#e74c3c'},
            {'text': '满载?', 'pos': (7, 3.2), 'shape': 'diamond', 'color': '#f39c12'},
            {'text': '返航卸载', 'pos': (10, 3.2), 'shape': 'rect', 'color': '#e67e22'},
            {'text': '继续巡航', 'pos': (7, 1.8), 'shape': 'rect', 'color': '#1abc9c'},
            {'text': '结束', 'pos': (7, 0.8), 'shape': 'oval', 'color': '#e74c3c'},
        ]
        
        # 绘制节点
        for node in flow_nodes:
            if node['shape'] == 'oval':
                ellipse = mpatches.Ellipse(node['pos'], 2, 0.8, 
                                          facecolor=node['color'], 
                                          edgecolor='black', linewidth=2)
                ax.add_patch(ellipse)
            elif node['shape'] == 'diamond':
                diamond = mpatches.RegularPolygon(node['pos'], 4, radius=0.8,
                                                 facecolor=node['color'],
                                                 edgecolor='black', linewidth=2)
                ax.add_patch(diamond)
            else:
                rect = FancyBboxPatch((node['pos'][0]-1, node['pos'][1]-0.4), 
                                     2, 0.8,
                                     boxstyle="round,pad=0.05",
                                     facecolor=node['color'],
                                     edgecolor='black', linewidth=2)
                ax.add_patch(rect)
            
            ax.text(node['pos'][0], node['pos'][1], node['text'],
                   ha='center', va='center', fontsize=9, fontweight='bold', color='white')
        
        # 绘制流程线
        flow_lines = [
            ((7, 8.1), (7, 7.6)),
            ((7, 6.6), (7, 6.2)),
            ((6.2, 5.8), (4, 5), '是'),
            ((4, 4.1), (4, 3.6)),
            ((4, 2.8), (7, 2.4)),
            ((7, 2.4), (7, 2.2)),
            ((7.8, 3.2), (10, 3.2), '是'),
            ((10, 2.8), (7.8, 2)),
            ((7, 1.4), (7, 1.2)),
            ((6.2, 5.8), (2, 5.8)),
            ((2, 5.8), (2, 0.8)),
            ((2, 0.8), (6, 0.8)),
        ]
        
        for line in flow_lines:
            if len(line) == 3:
                ax.annotate('', xy=line[1], xytext=line[0],
                           arrowprops=dict(arrowstyle='->', lw=2, color='#34495e'))
                mid_x = (line[0][0] + line[1][0]) / 2
                mid_y = (line[0][1] + line[1][1]) / 2
                ax.text(mid_x, mid_y + 0.2, line[2], fontsize=9, color='#e74c3c', fontweight='bold')
            else:
                ax.annotate('', xy=line[1], xytext=line[0],
                           arrowprops=dict(arrowstyle='->', lw=2, color='#34495e'))
        
        plt.tight_layout()
        plt.savefig(self.output_dir / 'module_flowchart.png', dpi=300, bbox_inches='tight')
        plt.close()
        print("[OK] 模块流程图已生成")
    
    def generate_mermaid_charts(self):
        """生成Mermaid图表代码"""
        mermaid_charts = {
            'system_architecture': '''
flowchart TB
    subgraph 感知层
        S1[浊度传感器 SEN0554]
        S2[溶解氧传感器 SEN0237]
        S3[TDS传感器 SEN0244]
        S4[ORP传感器 SEN0165]
        S5[超声波传感器 SEN0312]
        S6[HuskyLens AI视觉]
        S7[GNSS定位模块]
    end
    
    subgraph 控制层
        C1[行空板K10 主控]
        C2[掌控IO扩展板]
    end
    
    subgraph 执行层
        E1[直流减速电机]
        E2[舵机驱动]
        E3[打捞舱门]
        E4[RGB预警灯]
    end
    
    subgraph 通信层
        T1[WiFi/蓝牙]
        T2[MQTT通信]
        T3[数据平台]
    end
    
    S1 --> C1
    S2 --> C1
    S3 --> C1
    S4 --> C1
    S5 --> C1
    S6 --> C1
    S7 --> C1
    
    C1 --> C2
    C2 --> E1
    C2 --> E2
    C2 --> E3
    C2 --> E4
    
    C1 --> T1
    T1 --> T2
    T2 --> T3
''',
            'agent_architecture': '''
flowchart TB
    subgraph 中央决策层
        A1[中央决策Agent]
        A2[任务调度器]
        A3[状态管理器]
        A4[决策引擎]
    end
    
    subgraph 功能Agent层
        B1[水质检测Agent]
        B2[垃圾识别Agent]
        B3[清洁执行Agent]
        B4[导航定位Agent]
        B5[语音交互Agent]
        B6[数据平台Agent]
    end
    
    subgraph 硬件接口层
        H1[传感器驱动]
        H2[电机驱动]
        H3[通信模块]
    end
    
    A1 --> A2
    A1 --> A3
    A1 --> A4
    
    A1 <-->|消息总线| B1
    A1 <-->|消息总线| B2
    A1 <-->|消息总线| B3
    A1 <-->|消息总线| B4
    A1 <-->|消息总线| B5
    A1 <-->|消息总线| B6
    
    B1 --> H1
    B2 --> H1
    B3 --> H2
    B4 --> H2
    B5 --> H3
    B6 --> H3
''',
            'cleaning_workflow': '''
sequenceDiagram
    participant U as 用户/语音
    participant C as 中央决策Agent
    participant V as 垃圾识别Agent
    participant N as 导航定位Agent
    participant CL as 清洁执行Agent
    participant P as 数据平台
    
    U->>C: "开始清洁"指令
    C->>V: 启动视觉扫描
    V-->>C: 返回垃圾列表
    
    loop 遍历垃圾目标
        C->>N: 导航至目标
        N->>N: 路径规划+避障
        N-->>C: 到达目标
        
        C->>CL: 执行打捞
        CL->>CL: 开启舱门+收集
        CL-->>C: 完成打捞
        
        C->>P: 记录数据
    end
    
    C->>U: 播报完成
''',
            'data_flow': '''
flowchart LR
    A[传感器采集] --> B[数据预处理]
    B --> C[MQTT上传]
    C --> D[消息队列]
    D --> E[Express后端]
    
    E --> F{数据类型}
    F -->|水质数据| G[MongoDB存储]
    F -->|实时状态| H[Redis缓存]
    F -->|告警事件| I[告警处理]
    
    G --> J[React前端]
    H --> J
    I --> J
    
    J --> K[ECharts可视化]
    J --> L[高德地图]
    
    E --> M[Qwen AI分析]
    M --> N[智能报告]
    M --> O[异常诊断]
'''
        }
        
        # 保存Mermaid代码
        for name, code in mermaid_charts.items():
            with open(self.output_dir / f'{name}.mmd', 'w', encoding='utf-8') as f:
                f.write(code)
        
        print("[OK] Mermaid图表代码已生成")
    
    def generate_echarts_configs(self, water_df, garbage_df, cleaning_df):
        """生成ECharts配置"""
        
        # 1. 水质趋势图配置
        daily_water = water_df.groupby('date').agg({
            'turbidity_ntu': 'mean',
            'dissolved_oxygen_mgl': 'mean',
            'tds_ppm': 'mean',
            'orp_mv': 'mean'
        }).reset_index()
        
        water_trend_option = {
            "title": {"text": "水质参数7天变化趋势", "left": "center"},
            "tooltip": {"trigger": "axis"},
            "legend": {"data": ["浊度", "溶解氧", "TDS", "ORP"], "top": 30},
            "grid": {"left": "3%", "right": "4%", "bottom": "3%", "containLabel": True},
            "xAxis": {
                "type": "category",
                "boundaryGap": False,
                "data": daily_water['date'].tolist()
            },
            "yAxis": {"type": "value"},
            "series": [
                {
                    "name": "浊度",
                    "type": "line",
                    "data": daily_water['turbidity_ntu'].round(2).tolist(),
                    "smooth": True,
                    "itemStyle": {"color": "#FF6B6B"}
                },
                {
                    "name": "溶解氧",
                    "type": "line",
                    "data": daily_water['dissolved_oxygen_mgl'].round(2).tolist(),
                    "smooth": True,
                    "itemStyle": {"color": "#4ECDC4"}
                },
                {
                    "name": "TDS",
                    "type": "line",
                    "data": daily_water['tds_ppm'].round(2).tolist(),
                    "smooth": True,
                    "itemStyle": {"color": "#45B7D1"}
                },
                {
                    "name": "ORP",
                    "type": "line",
                    "data": daily_water['orp_mv'].round(2).tolist(),
                    "smooth": True,
                    "itemStyle": {"color": "#96CEB4"}
                }
            ]
        }
        
        # 2. 垃圾类型分布饼图
        garbage_counts = garbage_df['garbage_type'].value_counts()
        garbage_pie_option = {
            "title": {"text": "垃圾类型分布", "left": "center"},
            "tooltip": {"trigger": "item", "formatter": "{a} <br/>{b}: {c} ({d}%)"},
            "legend": {"orient": "vertical", "left": "left"},
            "series": [
                {
                    "name": "垃圾类型",
                    "type": "pie",
                    "radius": ["40%", "70%"],
                    "avoidLabelOverlap": False,
                    "itemStyle": {
                        "borderRadius": 10,
                        "borderColor": "#fff",
                        "borderWidth": 2
                    },
                    "label": {"show": True, "formatter": "{b}: {d}%"},
                    "data": [
                        {"value": int(count), "name": gtype}
                        for gtype, count in garbage_counts.items()
                    ]
                }
            ]
        }
        
        # 3. 清洁效率柱状图
        daily_cleaning = cleaning_df.groupby('day').agg({
            'volume_l': 'sum',
            'is_success': lambda x: x.mean() * 100
        }).reset_index()
        
        cleaning_efficiency_option = {
            "title": {"text": "每日清洁效率", "left": "center"},
            "tooltip": {"trigger": "axis", "axisPointer": {"type": "shadow"}},
            "legend": {"data": ["收集总量(L)", "成功率(%)"], "top": 30},
            "grid": {"left": "3%", "right": "4%", "bottom": "3%", "containLabel": True},
            "xAxis": {
                "type": "category",
                "data": [f"第{int(d)}天" for d in daily_cleaning['day']]
            },
            "yAxis": [
                {"type": "value", "name": "收集量(L)", "position": "left"},
                {"type": "value", "name": "成功率(%)", "position": "right", "max": 100}
            ],
            "series": [
                {
                    "name": "收集总量(L)",
                    "type": "bar",
                    "data": daily_cleaning['volume_l'].round(2).tolist(),
                    "itemStyle": {"color": "#2ecc71"}
                },
                {
                    "name": "成功率(%)",
                    "type": "line",
                    "yAxisIndex": 1,
                    "data": daily_cleaning['is_success'].round(2).tolist(),
                    "itemStyle": {"color": "#e74c3c"}
                }
            ]
        }
        
        # 保存ECharts配置
        echarts_configs = {
            'water_quality_trend': water_trend_option,
            'garbage_distribution': garbage_pie_option,
            'cleaning_efficiency': cleaning_efficiency_option
        }
        
        for name, config in echarts_configs.items():
            with open(self.output_dir / f'{name}_echarts.json', 'w', encoding='utf-8') as f:
                json.dump(config, f, ensure_ascii=False, indent=2)
        
        print("[OK] ECharts配置已生成")


def main():
    """主函数"""
    print("=" * 60)
    print("Chart and Data Generator")
    print("=" * 60)
    print()
    
    generator = ChartGenerator()
    generator.generate_all_charts()
    
    print()
    print("=" * 60)
    print("Done!")
    print(f"Output: {OUTPUT_DIR}")
    print("=" * 60)
    print("\nFiles:")
    for file in sorted(OUTPUT_DIR.glob('*')):
        print(f"  - {file.name}")


if __name__ == '__main__':
    main()
