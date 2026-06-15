<template>
  <div class="salary-chart-page art-full-height">
    <ElCard class="mb-4">
      <h2 class="page-title">薪资情况</h2>
    </ElCard>

    <div class="chart-grid">
      <ElCard class="chart-card">
        <template #header>
          <div class="card-header">
            <span>不同学历的薪资状况</span>
          </div>
        </template>
        <div ref="chartOneRef" class="chart-container"></div>
      </ElCard>

      <ElCard class="chart-card">
        <template #header>
          <div class="card-header">
            <span>不同经验的薪资状况</span>
          </div>
        </template>
        <div ref="chartTwoRef" class="chart-container"></div>
      </ElCard>

      <ElCard class="chart-card half-width">
        <template #header>
          <div class="card-header">
            <span>年底多薪</span>
          </div>
        </template>
        <div ref="chartThreeRef" class="chart-container"></div>
      </ElCard>

      <ElCard class="chart-card half-width">
        <template #header>
          <div class="card-header">
            <span>岗位要求</span>
          </div>
        </template>
        <div class="keyword-cloud">
          <img src="/key_cloud.png" alt="关键词云图" />
        </div>
      </ElCard>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted, onUnmounted } from 'vue'
  import { ElMessage } from 'element-plus'
  import * as echarts from 'echarts'
  import { fetchGetSalaryData, type SalaryStat } from '@/api/chart'

  defineOptions({ name: 'SalaryChart' })

  const chartOneRef = ref<HTMLDivElement>()
  const chartTwoRef = ref<HTMLDivElement>()
  const chartThreeRef = ref<HTMLDivElement>()

  let chartOne: echarts.ECharts | null = null
  let chartTwo: echarts.ECharts | null = null
  let chartThree: echarts.ECharts | null = null

  const educations = ref<string[]>([])
  const workExp = ref<string[]>([])
  const lineData = ref<string[]>([])
  const lineDa = ref<string[]>([])
  const barData = ref<Record<string, Record<string, SalaryStat>>>({})
  const bonusData = ref<Array<{ name: string; value: number }>>([])

  const getSalaryData = async () => {
    try {
      const res = await fetchGetSalaryData()
      educations.value = res.educations || []
      workExp.value = res.workExp || []
      lineData.value = res.lineData || []
      lineDa.value = res.lineDa || []
      barData.value = res.barData || {}
      bonusData.value = res.bonusData || res.BonusData || []

      initCharts()
    } catch (error) {
      console.error('获取薪资数据失败:', error)
      ElMessage.error('获取薪资数据失败')
    }
  }

  const initChartOne = () => {
    if (!chartOneRef.value) return

    chartOne = echarts.init(chartOneRef.value)

    const option = {
      color: ['#fa8c16', '#faad14', '#fadb14', '#a0d911', '#52c41a', '#13c2c2'],
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999'
          }
        }
      },
      toolbox: {
        feature: {
          dataView: { show: true, readOnly: false },
          restore: { show: true },
          saveAsImage: { show: true }
        }
      },
      legend: {
        data: lineData.value,
        bottom: 0,
        left: 'center'
      },
      xAxis: [
        {
          type: 'category',
          name: '学历',
          data: educations.value,
          position: 'top',
          axisPointer: {
            type: 'shadow'
          },
          axisTick: {
            alignWithLabel: true
          },
          nameTextStyle: {
            padding: [40, 20, 0, 0]
          }
        },
        {
          type: 'category',
          data: educations.value.flatMap(() => workExp.value),
          position: 'bottom',
          axisPointer: {
            type: 'shadow'
          },
          axisLabel: {
            interval: 0,
            rotate: 45,
            fontSize: 9,
            margin: 12,
            color: '#666'
          },
          axisTick: {
            alignWithLabel: true
          }
        }
      ],
      yAxis: [
        {
          type: 'value',
          name: '岗位数量(个)',
          position: 'left',
          nameTextStyle: {
            padding: [0, 40, 0, 0]
          }
        },
        {
          type: 'value',
          name: '薪资(元)',
          position: 'right',
          axisLabel: {
            formatter: '¥{value}'
          },
          nameTextStyle: {
            padding: [0, 0, 0, 40]
          }
        }
      ],
      series: [
        ...workExp.value.map((exp) => ({
          name: exp,
          type: 'bar',
          xAxisIndex: 0,
          yAxisIndex: 0,
          data: educations.value.map((edu) =>
            barData.value[edu] && barData.value[edu][exp] ? barData.value[edu][exp].count : 0
          ),
          barWidth: '13%'
        })),
        {
          name: '最低薪资',
          type: 'line',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: educations.value.flatMap((edu) =>
            workExp.value.map((exp) =>
              barData.value[edu] && barData.value[edu][exp]
                ? barData.value[edu][exp].minSalaries
                : 0
            )
          ),
          smooth: true
        },
        {
          name: '平均薪资',
          type: 'line',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: educations.value.flatMap((edu) =>
            workExp.value.map((exp) =>
              barData.value[edu] && barData.value[edu][exp] ? barData.value[edu][exp].avg : 0
            )
          ),
          smooth: true
        },
        {
          name: '最高薪资',
          type: 'line',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: educations.value.flatMap((edu) =>
            workExp.value.map((exp) =>
              barData.value[edu] && barData.value[edu][exp]
                ? barData.value[edu][exp].maxSalaries
                : 0
            )
          ),
          smooth: true
        }
      ]
    }

    chartOne.setOption(option)
  }

  const initChartTwo = () => {
    if (!chartTwoRef.value) return

    chartTwo = echarts.init(chartTwoRef.value)

    const option = {
      color: ['#1890ff', '#722ed1', '#eb2f96', '#f5222d', '#fa8c16', '#fadb14'],
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999'
          }
        }
      },
      toolbox: {
        feature: {
          dataView: { show: true, readOnly: false },
          restore: { show: true },
          saveAsImage: { show: true }
        }
      },
      legend: {
        data: lineDa.value,
        bottom: 0,
        left: 'center'
      },
      xAxis: [
        {
          type: 'category',
          name: '经验',
          data: workExp.value,
          position: 'top',
          axisPointer: {
            type: 'shadow'
          },
          axisTick: {
            alignWithLabel: true
          },
          nameTextStyle: {
            padding: [40, 20, 0, 0]
          }
        },
        {
          type: 'category',
          data: workExp.value.flatMap(() => educations.value),
          position: 'bottom',
          axisPointer: {
            type: 'shadow'
          },
          axisLabel: {
            interval: 0,
            rotate: 45,
            fontSize: 9,
            margin: 12,
            color: '#666'
          },
          axisTick: {
            alignWithLabel: true
          }
        }
      ],
      yAxis: [
        {
          type: 'value',
          name: '岗位数量(个)',
          position: 'left',
          nameTextStyle: {
            padding: [0, 40, 0, 0]
          }
        },
        {
          type: 'value',
          name: '薪资(元)',
          position: 'right',
          axisLabel: {
            formatter: '¥{value}'
          },
          nameTextStyle: {
            padding: [0, 0, 0, 40]
          }
        }
      ],
      series: [
        ...educations.value.map((edu) => ({
          name: edu,
          type: 'bar',
          xAxisIndex: 0,
          yAxisIndex: 0,
          data: workExp.value.map((exp) =>
            barData.value[edu] && barData.value[edu][exp] ? barData.value[edu][exp].count : 0
          ),
          barWidth: '9.5%'
        })),
        {
          name: '最低薪资',
          type: 'line',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: workExp.value.flatMap((exp) =>
            educations.value.map((edu) =>
              barData.value[edu] && barData.value[edu][exp]
                ? barData.value[edu][exp].minSalaries
                : 0
            )
          ),
          smooth: true
        },
        {
          name: '平均薪资',
          type: 'line',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: workExp.value.flatMap((exp) =>
            educations.value.map((edu) =>
              barData.value[edu] && barData.value[edu][exp] ? barData.value[edu][exp].avg : 0
            )
          ),
          smooth: true
        },
        {
          name: '最高薪资',
          type: 'line',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: workExp.value.flatMap((exp) =>
            educations.value.map((edu) =>
              barData.value[edu] && barData.value[edu][exp]
                ? barData.value[edu][exp].maxSalaries
                : 0
            )
          ),
          smooth: true
        }
      ]
    }

    chartTwo.setOption(option)
  }

  const initChartThree = () => {
    if (!chartThreeRef.value) return

    chartThree = echarts.init(chartThreeRef.value)

    const maxCount = Math.max(...bonusData.value.map((item) => item.value))

    const option = {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b} : {c} 个'
      },
      toolbox: {
        feature: {
          dataView: { readOnly: false },
          restore: {},
          saveAsImage: {}
        }
      },
      legend: {
        top: '5%',
        left: 'center'
      },
      series: [
        {
          name: '年底多薪岗位数',
          type: 'funnel',
          left: '10%',
          top: '20%',
          bottom: 10,
          width: '80%',
          min: 0,
          max: maxCount,
          minSize: '0%',
          maxSize: '100%',
          sort: 'descending',
          gap: 2,
          label: {
            show: true,
            position: 'inside'
          },
          labelLine: {
            length: 10,
            lineStyle: {
              width: 1,
              type: 'solid'
            }
          },
          itemStyle: {
            borderColor: '#fff',
            borderWidth: 1
          },
          emphasis: {
            label: {
              fontSize: 20
            }
          },
          data: bonusData.value
        }
      ]
    }

    chartThree.setOption(option)
  }

  const initCharts = () => {
    initChartOne()
    initChartTwo()
    initChartThree()
  }

  const handleResize = () => {
    chartOne?.resize()
    chartTwo?.resize()
    chartThree?.resize()
  }

  onMounted(() => {
    getSalaryData()
    window.addEventListener('resize', handleResize)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
    chartOne?.dispose()
    chartTwo?.dispose()
    chartThree?.dispose()
  })
</script>

<style scoped lang="scss">
  .salary-chart-page {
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

        &.half-width {
          grid-column: span 1;
        }

        .card-header {
          font-size: 16px;
          font-weight: 600;
          color: var(--el-text-color-primary);
        }

        .chart-container {
          width: 100%;
          height: 500px;
        }

        .keyword-cloud {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;

          img {
            max-width: 100%;
            height: auto;
          }
        }
      }
    }
  }

  @media (max-width: 768px) {
    .salary-chart-page {
      .chart-grid {
        grid-template-columns: 1fr;

        .chart-card.half-width {
          grid-column: span 1;
        }
      }
    }
  }
</style>
