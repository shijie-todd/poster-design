
function(data) {
    const chartData = data.chartData;
    const legendData = (chartData || []).map(item => item.name);
    const series1Data = (chartData || []).map(item => ({
        name: item.name,
        value: item.count,
        itemStyle: {
            color: item.color
        }
    }));
    const series2Data = (chartData || []).map(item => ({
        name: item.name,
        value: item.time,
        itemStyle: {
            color: item.color
        }
    }));

    return {
        backgroundColor: 'transparent',
        legend: {
            show: true,
            left: 'center',
            top: 'bottom',
            data: legendData,
            textStyle: {
                fontSize: 14
            }
        },
        series: [
            {
                name: '左侧数据系列',
                type: 'pie',
                radius: ['10%', '40%'],
                center: ['25%', '40%'],
                roseType: 'radius',
                label: {
                    show: true,
                    formatter: '{b}\n{c}个\n{d}%'
                },
                data: series1Data,
            },
            {
                name: '右侧数据系列',
                type: 'pie',
                radius: ['10%', '40%'],
                center: ['75%', '40%'],
                roseType: 'radius',
                label: {
                    show: true,
                    formatter: '{b}\n{c}h\n{d}%'
                },
                data: series2Data,
            }
        ]
    }
}