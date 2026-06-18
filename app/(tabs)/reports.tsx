// app/(tabs)/reports.tsx
import { useAuth } from '@/hooks/useAuth';
import { useExpenses } from '@/hooks/useExpenses';
import { useGoals } from '@/hooks/useGoals';
import { useIncome } from '@/hooks/useIncome';
import { calculateInsights, formatChartData, getMonthlyTrendData, getWeeklyTrendData } from '@/utils/chartUtils';
import { formatCurrency } from '@/utils/formatCurrency';
import React, { useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  BarChart,
  LineChart,
  PieChart
} from "react-native-chart-kit";
import { SafeAreaView } from 'react-native-safe-area-context';
const screenWidth = Dimensions.get("window").width;

export default function ReportsScreen() {
  const { user } = useAuth();
  const { expenses, categoryTotals, totalExpenses, loading: expensesLoading } = useExpenses(user?.id || null);
  const { goals, loading: goalsLoading } = useGoals(user?.id || null);
  const { monthlyIncomeSetting } = useIncome(user?.id || null);
  const [chartType, setChartType] = useState<'pie' | 'bar' | 'line'>('pie');
  
  // Safely calculate insights
  const insights = calculateInsights(expenses || [], categoryTotals || {});
  const pieChartData = formatChartData(categoryTotals || {});
  const barChartData = getMonthlyTrendData(expenses || []);
  const lineChartData = getWeeklyTrendData(expenses || []);
  const monthlyIncome = monthlyIncomeSetting || 0;
  const savingsRate = monthlyIncome > 0 ? ((monthlyIncome - insights.totalSpent) / monthlyIncome) * 100 : 0;

  // Chart configuration
  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(46, 120, 78, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#2e784e',
    },
  };

  if (expensesLoading || goalsLoading) {
    return (
      <View style={styles.center}>
        <Text>Loading reports...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Financial Reports</Text>
      
      {/* Income Summary */}
      <View style={styles.incomeSummary}>
        <Text style={styles.incomeLabel}>Monthly Income: {formatCurrency(monthlyIncome)}</Text>
        <Text style={styles.savingsRateText}>
          Savings Rate: {savingsRate.toFixed(1)}%
        </Text>
      </View>

      {/* Chart Type Selector */}
      <View style={styles.chartSelector}>
        <TouchableOpacity 
          style={[styles.selectorButton, chartType === 'pie' && styles.activeButton]}
          onPress={() => setChartType('pie')}
        >
          <Text style={[styles.selectorText, chartType === 'pie' && styles.activeText]}>
            Categories
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.selectorButton, chartType === 'bar' && styles.activeButton]}
          onPress={() => setChartType('bar')}
        >
          <Text style={[styles.selectorText, chartType === 'bar' && styles.activeText]}>
            Monthly
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.selectorButton, chartType === 'line' && styles.activeButton]}
          onPress={() => setChartType('line')}
        >
          <Text style={[styles.selectorText, chartType === 'line' && styles.activeText]}>
            Weekly
          </Text>
        </TouchableOpacity>
      </View>

      {/* Chart Display */}
      <View style={styles.chartContainer}>
        {chartType === 'pie' && pieChartData.length > 0 && (
          <View>
            <Text style={styles.chartTitle}>Spending by Category</Text>
            <PieChart
              data={pieChartData}
              width={screenWidth - 40}
              height={220}
              chartConfig={chartConfig}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          </View>
        )}

        {chartType === 'bar' && barChartData.labels.length > 0 && (
          <View>
            <Text style={styles.chartTitle}>Monthly Spending Trend</Text>
            <BarChart
              data={barChartData}
              width={screenWidth - 40}
              height={220}
              yAxisLabel="KES"
              chartConfig={chartConfig}
              verticalLabelRotation={0}
            />
          </View>
        )}

        {chartType === 'line' && lineChartData.labels.length > 0 && (
          <View>
            <Text style={styles.chartTitle}>Weekly Spending Pattern</Text>
            <LineChart
              data={lineChartData}
              width={screenWidth - 40}
              height={220}
              chartConfig={chartConfig}
            />
          </View>
        )}

        {(chartType === 'pie' && pieChartData.length === 0) ||
         (chartType === 'bar' && barChartData.labels.length === 0) ||
         (chartType === 'line' && lineChartData.labels.length === 0) ? (
          <View style={styles.emptyChart}>
            <Text style={styles.emptyChartText}>No data available</Text>
            <Text style={styles.emptyChartSubtext}>Add expenses to see charts</Text>
          </View>
        ) : null}
      </View>

      {/* Financial Insights */}
      <View style={styles.insightsSection}>
        <Text style={styles.insightsTitle}>📊 Financial Insights</Text>
        <Text style={styles.insight}>💰 Total Spent: {formatCurrency(insights.totalSpent)}</Text>
        <Text style={styles.insight}>📊 Average Expense: {formatCurrency(insights.avgExpense)}</Text>
        <Text style={styles.insight}>🏆 Top Category: {insights.topCategory}</Text>
        <Text style={styles.insight}>📈 Transactions: {insights.transactionCount}</Text>
        <Text style={styles.insight}>🏦 Monthly Income: {formatCurrency(monthlyIncome)}</Text>
        <Text style={styles.insight}>💹 Savings Rate: {savingsRate.toFixed(1)}%</Text>
      </View>

      {/* Goals Progress */}
      {goals.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎯 Goals Progress</Text>
          {goals.map(goal => {
            const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
            const daysLeft = Math.ceil((goal.deadline.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
            
            return (
              <View key={goal.id} style={styles.goalItem}>
                <View style={styles.goalHeader}>
                  <Text style={styles.goalName}>{goal.name}</Text>
                  <Text style={styles.daysLeft}>
                    {daysLeft > 0 ? `${daysLeft} days left` : 'Deadline passed'}
                  </Text>
                </View>
                <View style={styles.progressBar}>
                  <View 
                    style={[styles.progressFill, { width: `${Math.min(progress, 100)}%` }]} 
                  />
                </View>
                <Text style={styles.progressText}>
                  {formatCurrency(goal.currentAmount)} of {formatCurrency(goal.targetAmount)} ({progress.toFixed(1)}%)
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5', // Match your app's background color
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginVertical: 20,
  },
  incomeSummary: {
    backgroundColor: '#e8f5e9',
    margin: 20,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  incomeLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e784e',
  },
  savingsRateText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e784e',
  },
  chartSelector: {
    flexDirection: 'row',
    backgroundColor: 'white',
    margin: 20,
    padding: 10,
    borderRadius: 12,
    elevation: 2,
  },
  selectorButton: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeButton: {
    backgroundColor: '#2e784e',
  },
  selectorText: {
    fontSize: 14,
    color: '#666',
  },
  activeText: {
    color: 'white',
  },
  chartContainer: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  emptyChart: {
    alignItems: 'center',
    padding: 30,
  },
  emptyChartText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  emptyChartSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  insightsSection: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    marginBottom: 20,
  },
  insightsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  insight: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  section: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  goalItem: {
    marginBottom: 20,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  goalName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  daysLeft: {
    fontSize: 12,
    color: '#999',
  },
  progressBar: {
    height: 10,
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 5,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2e784e',
    borderRadius: 5,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
  },
});
