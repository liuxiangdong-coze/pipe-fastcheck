/**
 * 点选 DN 后，将页面平滑滚动到详情卡（#detail-anchor）区域。
 * 详情卡为条件渲染，需等待 React 提交 DOM 后执行。
 */
export function scrollToDetailCard() {
  setTimeout(() => {
    const el = document.getElementById('detail-anchor');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 60);
}