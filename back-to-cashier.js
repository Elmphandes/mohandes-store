/* زر «رجوع للكاشير» — يظهر بس لما اللينك فيه ?back=cashier */
(function () {
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('back') !== 'cashier') return;
  } catch (e) { return; }
  function build() {
    if (document.getElementById('mh-back-cashier')) return;
    var a = document.createElement('a');
    a.id = 'mh-back-cashier';
    a.href = 'cashier.html';
    a.textContent = 'رجوع للكاشير';
    a.setAttribute('dir', 'rtl');
    a.style.cssText = 'position:fixed;top:10px;right:10px;z-index:2147483000;display:inline-flex;align-items:center;gap:6px;padding:9px 16px;border-radius:999px;background:#0b5cad;color:#fff;font:700 15px/1 "Cairo",Tahoma,system-ui,sans-serif;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25);border:2px solid #fff;';
    (document.body || document.documentElement).appendChild(a);
  }
  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
