<template>
  <div class="company-chart-page art-full-height">
    <ElCard class="mb-4">
      <h2 class="page-title">企业情况</h2>
    </ElCard>

    <div class="chart-grid">
      <ElCard class="chart-card">
        <template #header>
          <div class="card-header">
            <span>公司地址</span>
          </div>
        </template>
        <div ref="chartOneRef" class="chart-container"></div>
      </ElCard>

      <ElCard class="chart-card">
        <template #header>
          <div class="card-header">
            <span>公司规模</span>
          </div>
        </template>
        <div ref="chartTwoRef" class="chart-container"></div>
      </ElCard>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted, onUnmounted, nextTick } from 'vue'
  import { ElMessage } from 'element-plus'
  import * as echarts from 'echarts'
  import { fetchGetCompanyData } from '@/api/chart'

  defineOptions({ name: 'CompanyChart' })

  const chartOneRef = ref<HTMLDivElement>()
  const chartTwoRef = ref<HTMLDivElement>()

  let chartOne: echarts.ECharts | null = null
  let chartTwo: echarts.ECharts | null = null

  const pieData = ref<Array<{ name: string; value: number }>>([])
  const companySizes = ref<string[]>([])
  const lineData = ref<number[]>([])

  const getCompanyData = async () => {
    try {
      const res = await fetchGetCompanyData()
      pieData.value = res.pieData || []
      companySizes.value = res.companySizes || []
      lineData.value = res.lineData || []

      await nextTick()
      initCharts()
    } catch (error) {
      console.error('获取企业数据失败:', error)
      ElMessage.error('获取企业数据失败')
    }
  }

  const initChartOne = () => {
    if (!chartOneRef.value) return

    chartOne = echarts.init(chartOneRef.value)

    const option = {
      title: {
        text: '公司地址分布饼状图',
        x: '40%'
      },
      tooltip: {
        trigger: 'axis'
      },
      toolbox: {
        show: true,
        feature: {
          dataView: { show: true, readOnly: true },
          restore: { show: true },
          saveAsImage: { show: true }
        }
      },
      legend: {
        top: '5%',
        x: 'left',
        y: 'top',
        orient: 'vertical',
        padding: [-20, 0, 0, 0],
        textStyle: {
          fontSize: 10
        }
      },
      series: [
        {
          name: '公司数量',
          type: 'pie',
          radius: ['40%', '70%'],
          center: ['65%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: false,
            position: 'center',
            formatter: '{b}: {c}个'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 18,
              fontWeight: 'bold',
              formatter: '{b}: {c}个'
            }
          },
          labelLine: {
            show: false
          },
          data: pieData.value
        }
      ]
    }

    chartOne.setOption(option)
  }

  const initChartTwo = () => {
    if (!chartTwoRef.value) return

    chartTwo = echarts.init(chartTwoRef.value)

    const option = {
      color: ['#80FFA5', '#00DDFF', '#37A2FF', '#FF0087', '#FFBF00'],
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#6a7985'
          }
        }
      },
      toolbox: {
        show: true,
        feature: {
          dataView: { show: true, readOnly: true },
          magicType: { show: true, type: ['line', 'bar'] },
          restore: { show: true },
          saveAsImage: { show: true }
        }
      },
      xAxis: [
        {
          type: 'category',
          boundaryGap: false,
          data: companySizes.value,
          axisLabel: {
            interval: 0,
            rotate: 30,
            fontSize: 10,
            margin: 10
          },
          axisTick: {
            alignWithLabel: true
          }
        }
      ],
      yAxis: [
        {
          type: 'value',
          name: '公司数量',
          nameLocation: 'end',
          nameGap: 20
        }
      ],
      series: [
        {
          name: '公司数量',
          type: 'line',
          stack: 'Total',
          smooth: true,
          lineStyle: {
            width: 0
          },
          showSymbol: false,
          areaStyle: {
            opacity: 0.8,
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: 'rgb(128, 255, 165)'
              },
              {
                offset: 1,
                color: 'rgb(1, 191, 236)'
              }
            ])
          },
          emphasis: {
            focus: 'series'
          },
          data: lineData.value
        }
      ]
    }

    chartTwo.setOption(option)
  }

  const initCharts = () => {
    nextTick(() => {
      initChartOne()
      initChartTwo()

      setTimeout(() => {
        chartOne?.resize()
        chartTwo?.resize()
      }, 100)
    })
  }

  const handleResize = () => {
    chartOne?.resize()
    chartTwo?.resize()
  }

  onMounted(() => {
    getCompanyData()
    window.addEventListener('resize', handleResize)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
    chartOne?.dispose()
    chartTwo?.dispose()
  })
</script>

<style scoped lang="scss">
  .company-chart-page {
    padding: 20px;

    .page-title {
      font-size: 24px;
      font-weight: 600;
      margin: 0;
      color: var(--el-text-color-primary);
    }

    .chart-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
      margin-top: 20px;

      .chart-card {
        width: 100%;

        .card-header {
          font-size: 16px;
          font-weight: 600;
          color: var(--el-text-color-primary);
        }

        .chart-container {
          width: 100%;
          height: 500px;
        }
      }
    }
  }

  @media (max-width: 768px) {
    .company-chart-page {
      .chart-grid {
        grid-template-columns: 1fr;
      }
    }
  }
</style>
