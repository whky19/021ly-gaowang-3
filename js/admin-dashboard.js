/*
 * 文件名：admin-dashboard.js
 * 功能：后台仪表盘：统计卡片、ECharts 图表、最近订单、热销商品
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  let categoryChart = null;
  let trendChart = null;

  function renderCharts(data) {
    if (!window.echarts) return;
    const categoryEl = document.getElementById('ly-chart-category');
    const trendEl = document.getElementById('ly-chart-trend');
    if (categoryEl) {
      categoryChart = window.echarts.init(categoryEl);
      categoryChart.setOption({
        grid: { left: 18, right: 20, top: 28, bottom: 10, containLabel: true },
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        xAxis: {
          type: 'category',
          data: data.categoryCounts.map((item) => item.name),
          axisLine: { lineStyle: { color: '#e8ebf0' } },
          axisLabel: { color: '#8b93a1', fontSize: 11, interval: 0 },
          axisTick: { show: false },
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { color: '#f2f4f7' } },
          axisLabel: { color: '#aab2bf', fontSize: 11 },
        },
        series: [
          {
            type: 'bar',
            data: data.categoryCounts.map((item) => item.value),
            barWidth: 22,
            itemStyle: {
              borderRadius: [5, 5, 0, 0],
              color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#ff7a00' },
                { offset: 1, color: '#ff3a00' },
              ]),
            },
          },
        ],
      });
    }

    if (trendEl) {
      trendChart = window.echarts.init(trendEl);
      trendChart.setOption({
        grid: { left: 18, right: 22, top: 28, bottom: 10, containLabel: true },
        tooltip: { trigger: 'axis' },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: data.recent7Days.map((item) => item.date.slice(5)),
          axisLine: { lineStyle: { color: '#e8ebf0' } },
          axisLabel: { color: '#8b93a1', fontSize: 11 },
          axisTick: { show: false },
        },
        yAxis: {
          type: 'value',
          minInterval: 1,
          splitLine: { lineStyle: { color: '#f2f4f7' } },
          axisLabel: { color: '#aab2bf', fontSize: 11 },
        },
        series: [
          {
            type: 'line',
            smooth: true,
            symbol: 'circle',
            symbolSize: 7,
            data: data.recent7Days.map((item) => item.count),
            lineStyle: { width: 3, color: '#2f6bff' },
            itemStyle: { color: '#fff', borderWidth: 2, borderColor: '#2f6bff' },
            areaStyle: {
              color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(47,107,255,.22)' },
                { offset: 1, color: 'rgba(47,107,255,.02)' },
              ]),
            },
          },
        ],
      });
    }

    window.addEventListener('resize', () => {
      if (categoryChart) categoryChart.resize();
      if (trendChart) trendChart.resize();
    });
  }

  function renderOrders(list) {
    const tbody = document.getElementById('ly-recent-orders');
    if (!tbody) return;
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="color:#aaa">暂无订单</td></tr>';
      return;
    }
    tbody.innerHTML = list
      .map(
        (order) => `
        <tr>
          <td>LY${String(order.id).padStart(6, '0')}</td>
          <td><div class="ly-admin-table__goods"><p>${window.lyEscape(order.goods_title)}</p></div></td>
          <td>${window.lyEscape(order.nickname || '')}</td>
          <td style="color:#ff4400;font-weight:600">¥${window.lyMoney(order.total)}</td>
          <td><span class="${window.lyAdminStatusTag(order.status)}">${window.lyEscape(order.status)}</span></td>
          <td style="color:#98a0ad">${window.lyFormatDate(order.created_at)}</td>
        </tr>`
      )
      .join('');
  }

  function renderTopGoods(list) {
    const box = document.getElementById('ly-top-goods');
    if (!box) return;
    box.innerHTML = list
      .map(
        (item, index) => `
        <a href="/admin/goods.html" style="display:flex;align-items:center;gap:11px;padding:8px 0;border-bottom:1px solid #f2f4f7">
          <span style="width:20px;color:${index < 3 ? '#ff4400' : '#aab2bf'};font-weight:800;font-size:13px">${index + 1}</span>
          <img src="${window.lyEscape(item.cover)}" alt="${window.lyEscape(item.title)}" style="width:44px;height:44px;border-radius:7px;object-fit:cover;background:#fafafa">
          <div style="flex:1;min-width:0">
            <p style="font-size:12px;color:#333;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${window.lyEscape(item.title)}</p>
            <p style="font-size:11px;color:#aab2bf;margin-top:2px">销量 ${item.sales} · ¥${window.lyMoney(item.price)}</p>
          </div>
        </a>`
      )
      .join('');
  }

  async function init() {
    if (!window.lyRequireAdmin()) return;
    try {
      const data = await window.lyGet('/api/admin/stat/overview');
      document.getElementById('ly-stat-goods').innerHTML = data.totals.totalGoods + ' <small>件</small>';
      document.getElementById('ly-stat-users').innerHTML = data.totals.totalUsers + ' <small>人</small>';
      document.getElementById('ly-stat-orders').innerHTML = data.totals.totalOrders + ' <small>笔</small>';
      document.getElementById('ly-stat-gmv').textContent = '¥' + window.lyMoney(data.totals.gmv);

      const pending = data.orderStatus.find((item) => item.name === '待付款');
      const foot = document.getElementById('ly-stat-order-foot');
      if (foot && pending) foot.textContent = '待付款 ' + pending.value + ' 笔 · 评价 ' + data.totals.totalComments + ' 条';

      renderCharts(data);
      renderOrders(data.recentOrders);
      renderTopGoods(data.topGoods);
    } catch (err) {
      window.lyToast(err.message, 'error');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
