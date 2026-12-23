/* BestShopio Admin · Settings prototype — SPA sub-module of the shared shell.
   When the route is #/settings/* the shell (../assets/shell.js) renders the
   settings sidebar (7 items) + a "Settings" bar, then mounts this module via
   window.VIEWS.settings.render(rootEl, rest). This file renders ONLY the content
   of the active settings sub-page into #root (NO internal left sub-nav). `rest`
   (the part after #/settings/) selects the sub-page.
   Mirrors reference/bestvoy-admin web-antd settings/** views & copy exactly.
   SECURITY: secret fields render masked placeholders only — never plaintext. */
(function () {
  const D = window.DATA_SETTINGS;
  let root; // set by the SPA shell router via VIEWS.settings.render(el, rest)
  let shopifyConnectionSetupOpen = new URLSearchParams(window.location.search).get('connect') === 'shopify';

  function setShopifyConnectionSetupRoute(open) {
    const destination = new URL(window.location.href);
    if (open) destination.searchParams.set('connect', 'shopify');
    else destination.searchParams.delete('connect');
    window.history.replaceState(null, '', destination.pathname + destination.search + destination.hash);
    shopifyConnectionSetupOpen = open;
  }

  // tiny html -> element helper (same pattern as orders prototype)
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---- inline icons (match shell.js .nav-ico style) ----
  const svg = (p, w) => '<svg viewBox="0 0 24 24" width="' + (w || 18) + '" height="' + (w || 18) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
  const I = {
    truck:  svg('<path d="M10 17h4V5H2v12h2"/><path d="M14 9h4l4 4v4h-2"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="17.5" cy="17.5" r="1.5"/>'),
    chevR:  svg('<path d="m9 18 6-6-6-6"/>', 16),
    chevL:  svg('<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>', 18),
    chevD:  svg('<path d="m6 9 6 6 6-6"/>', 16),
    plus:   svg('<path d="M12 5v14M5 12h14"/>', 16),
    image:  svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4.35-4.35a2 2 0 0 0-2.83 0L5 19"/>', 18),
    x:      svg('<path d="M18 6 6 18M6 6l12 12"/>', 16),
    globe:  svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14.5 14.5 0 0 0 0 18 14.5 14.5 0 0 0 0-18"/>', 16),
    check:  svg('<path d="M20 6 9 17l-5-5"/>', 14),
    tagSm:  svg('<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1.3"/>', 18),
    grid:   svg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>', 18),
    pencil: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>', 16),
    trash:  svg('<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>', 16),
    dots:   svg('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', 16),
    grip:   svg('<circle cx="9" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="18" r="1"/>', 16),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', 16),
    info:   svg('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>', 16),
    analytics: svg('<path d="M4 19V10M10 19V5M16 19v-7M22 19H2"/>', 18),
    facebook:  svg('<path d="M14.5 4.5h-2.2A3.3 3.3 0 0 0 9 7.8V10H6v4h3v6h4v-6h3l.8-4H13V8.2c0-.8.3-1.2 1.3-1.2h2.5V3.2c-.7-.1-1.5-.2-2.3-.2Z"/>', 18),
    google:    svg('<path d="M20.5 12.2c0 4.7-3.2 8-8.3 8A8.2 8.2 0 1 1 12 3.8c2.1 0 3.8.8 5.1 2L15 7.8A4.8 4.8 0 1 0 16 13h-3.8V10h8.1c.1.5.2 1.1.2 2.2Z"/>', 18),
    external: svg('<path d="M14 5h5v5"/><path d="M10 14 19 5"/><path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>', 14),
    alert: svg('<path d="M10.3 4.2 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>', 16),
    refresh: svg('<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v5h-5"/>', 16),
    eye: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>', 16),
  };

  // Backend returns required[] and existing[]. This prototype keeps the same
  // contract: compare the two lists and do not group scopes on the merchant UI.
  const SHOPIFY_SCOPES_DOCS = 'https://shopify.dev/docs/api/usage/access-scopes';
  const SHOPIFY_REQUIRED_SCOPES = [
    'read_customers', 'read_discounts', 'read_inventory', 'write_order_edits', 'read_order_edits',
    'read_orders', 'write_orders', 'read_products', 'read_purchase_options', 'read_reports', 'read_script_tags',
    'write_script_tags', 'read_shipping', 'write_draft_orders', 'read_draft_orders', 'read_legal_policies'
  ];

  function currentShopifyStore() {
    const stores = window.STORES || [];
    const name = (window.SITE && window.SITE.store) || (stores[0] && stores[0].name) || 'Lavender Labs';
    return stores.filter((store) => store.name === name)[0] || stores[0] || { name: name, url: 'lavender-labs.myshopify.com' };
  }

  function shopifyStoreHandle(store) {
    return String((store && store.url) || '').replace(/\.myshopify\.com$/i, '') || 'lavender-labs';
  }

  // Store A (first connected store) has a complete grant. Store B is the
  // common “created the app with too few scopes” case used in this prototype.
  function shopifyGrantedScopeIds(store) {
    const healthy = typeof window.shopifyPermissionsHealthy === 'function'
      ? window.shopifyPermissionsHealthy(store && store.name)
      : !(window.STORES && window.STORES[1] && store && store.name === window.STORES[1].name);
    if (!healthy) return ['read_products', 'read_inventory', 'read_discounts'];
    return SHOPIFY_REQUIRED_SCOPES.slice();
  }

  function shopifyAdminUrl(store) {
    return 'https://admin.shopify.com/store/' + encodeURIComponent(shopifyStoreHandle(store));
  }

  function subscriptionState() {
    if (!D.subscriptions) D.subscriptions = { lastSyncedLabel: 'just now', sellingPlans: [], contracts: [] };
    if (!D.subscriptions.contracts) D.subscriptions.contracts = [];
    return D.subscriptions;
  }

  function merchantPlans() {
    return (subscriptionState().sellingPlans || []).filter((p) => p && p.origin === 'bestcheckout');
  }
  function intervalLabel(interval) {
    if (!interval) return '—';
    const unit = interval.every === 1 ? interval.unit : interval.unit + 's';
    return 'Every ' + interval.every + ' ' + unit;
  }
  function checkoutCadenceLabel(interval) {
    const every = Number(interval && interval.every);
    const raw = String((interval && interval.unit) || '').toLowerCase();
    if (!every || !raw) return 'Delivery every 1 month';
    const unit = every === 1 ? raw.replace(/s$/, '') : (/s$/.test(raw) ? raw : raw + 's');
    return 'Delivery every ' + every + ' ' + unit;
  }

  function discountLabel(discount) {
    if (!discount) return '—';
    if (discount.type === 'percent') return discount.value + '% off';
    return '$' + Number(discount.value).toFixed(2) + ' off';
  }
  function intervalDiscountText(p) {
    return intervalLabel(p && p.interval) + ' · ' + discountLabel(p && p.discount);
  }
  function intervalDiscountLines(p) {
    const terms = intervalDiscountText(p);
    const bun = activeBundleFor(p && p.product, p && p.productId);
    const tiers = (bun && bun.tiers) || [];
    if (!tiers.length) return [terms];
    return tiers.map((t) => {
      const name = String((t && t.title) || '').trim() || ('Buy ' + ((t && t.qty) || 1));
      return name + ' · ' + terms;
    });
  }
  function intervalDiscountTitle(p) {
    return intervalDiscountLines(p).join('\n');
  }
  function intervalDiscountCell(p) {
    const lines = intervalDiscountLines(p);
    if (lines.length === 1) return esc(lines[0]);
    return '<div class="sub-offer">' + lines.map((line) => '<div>' + esc(line) + '</div>').join('') + '</div>';
  }

  function mappingPill(mapping) {
    if (mapping === 'mapped') return '<span class="pill pill-green">Ready to use</span>';
    if (mapping === 'unmatched') return '<span class="pill pill-orange">Product not synced</span>';
    if (mapping === 'skipped') return '<span class="pill pill-gray">Not used</span>';
    return '<span class="pill pill-orange">Product not synced</span>';
  }

  function refreshSellingPlans(done) {
    const state = subscriptionState();
    state.lastSyncedLabel = 'just now';
    state.lastSyncedAt = '2026-09-05 14:10';
    toast('Subscriptions refreshed from Shopify');
    if (done) done();
  }

  // The shared shell translates lazily rendered views at runtime. Register this
  // page's copy here so the Chinese interface stays coherent without changing
  // the English source strings used by the rest of the prototype.
  if (window.I18N && window.I18N.extend) {
    window.I18N.extend({
      'Subscriptions': '订阅',
      'Plans': '订阅',
      'Contracts': '合同',
      'Created after a successful BestCheckout payment. Shopify app contracts stay in that app.': '支付成功后才会在 BestCheckout 生成。Shopify 订阅应用里的合同仍留在原应用。',
      'Contract ID': '合同 ID',
      'Contracts ID': '合同 ID',
      'Search customer': '搜索客户',
      'Search email': '搜索邮箱',
      'Search plan': '搜索订阅',
      'Search subscription': '搜索订阅',
      'Subscription': '订阅',
      'Search contract ID': '搜索合同 ID',
      'No contracts in this view.': '这个视图里还没有合同。',
      'Next charge': '下次扣款',
      'Past due': '逾期',
      'Cancelled': '已取消',
      'Frequency': '周期',
      'Amount per cycle': '每期金额',
      'Charges completed': '已扣款次数',
      'Billing schedule': '扣款计划',
      'Upcoming orders': '即将扣款',
      'Past orders': '历史订单',
      'Activity log': '活动记录',
      'Change shipping address': '编辑收货地址',
      'Edit shipping address': '编辑收货地址',
      'Retry payment now': '立即重试扣款',
      'Update payment method': '更新支付方式',
      'Cancel subscription': '取消订阅',
      'Cancel this subscription? It will stop future charges.': '取消这份订阅？之后将不再扣款。',
      'Enter an email.': '请输入邮箱。',
      'Enter a country/region.': '请输入国家/地区。',
      'Select a country/region.': '请选择国家/地区。',
      'Enter a first name.': '请输入名。',
      'Enter a last name.': '请输入姓。',
      'Enter an address.': '请输入地址。',
      'Enter a state.': '请输入州/省。',
      'Select a state.': '请选择州/省。',
      'Enter a city.': '请输入城市。',
      'Select a city.': '请选择城市。',
      'Enter a ZIP code.': '请输入邮编。',
      'This contract was not found': '找不到这份合同。',
      'Selling plans from Shopify': '来自 Shopify 的订阅',
      'Imported from Shopify Selling Plans. Create or edit them in Shopify or your subscription app.': '从 Shopify 导入。请在 Shopify 或订阅应用中创建和编辑。',
      'If the product has an active Bundle, shoppers pick One-time or Subscribe & Save on the product page. Products without a Bundle still use checkout intercept.': '商品有启用中的套装时，买家在商品页选择一次性购买或订阅省。没有套装的普通商品仍走结账拦截。',
      'Create subscriptions here. Plans from Shopify, Appstle, Skio, or Kaching are not imported — recreate them if you still need them. With an active Bundle, shoppers pick One-time or Subscribe & Save on the product page. Without a Bundle, BestCheckout does not take over the product page; checkout follows the shopper\'s subscribe checkbox only when this plan is active.': '请在这里创建订阅。Shopify、Appstle、Skio、Kaching 里的订阅不会导入，需要的请重新建。有启用套装时，买家在商品页购买选项里选一次性或订阅省。没有套装则不接管商品页；买家已勾选订阅且本计划已启用，结账才按订阅走，否则一次性。',
      'Create the offer here. Shopify subscription apps are not imported. If this product has an active Bundle, shoppers see it on the product page; otherwise it is offered at checkout only.': '请在这里创建订阅。不会从 Shopify 订阅应用导入。该商品有启用套装时出现在商品页买盒，否则只在结账拦截中提供。',
      'Subscribe & Save offers one product or bundle on a recurring schedule. If that product has an active Bundle, shoppers pick one-time or subscribe on its product page; otherwise it is offered at checkout.': '“订阅省”按周期绑定一个商品或套装。该商品有启用套装时，买家在商品页选择一次性购买或订阅；否则只在结账拦截中提供。',
      'Subscribe & Save offers one product or bundle on a recurring schedule. Customers pick one-time or subscribe on its product page.': '“订阅省”按周期绑定一个商品或套装。客户在商品页选择一次性购买或订阅。',
      'Enter a discount of 0 or more.': '请输入不小于 0 的折扣。',
      'Billing': '扣款',
      'Performance': '数据表现',
      'Created': '创建时间',
      'Add product': '添加商品',
      'Purchase options': '购买方式',
      'One-time Purchase': '一次性购买',
      'Subscribe & Save': '订阅省',
      'Plan name': '订阅名称',
      'Bill every': '扣款周期',
      'One-time price': '一次性价格',
      'Subscription discount': '订阅折扣',
      'Percentage off': '百分比折扣',
      'Fixed amount': '固定金额',
      'Recurring price': '续订价格',
      'Commitment': '承诺期',
      'Minimum cycles': '最少期数',
      'Storefront style': '店铺展示样式',
      'Radio list': '单选列表',
      'Buttons': '按钮',
      'Bordered': '描边卡片',
      'Pills': '胶囊按钮',
      'Subscribe CTA': '订阅主按钮',
      'One-time purchase': '一次性购买',
      'Sold as a bundle': '按套装售卖',
      'Force subscription': '强制订阅',
      'When on, checkout uses this plan even if the shopper did not check Subscribe on the product page.': '开启后，即使买家没有在商品页勾选订阅，只要命中本计划，结账也按订阅走。',
      'Show delivery details': '展示配送说明',
      'When on, checkout shows the delivery interval and savings under the product.': '开启后，结账页商品下方会显示配送周期和优惠。',
      'This product has no active Bundle. Checkout uses this plan even if the shopper did not check Subscribe on the product page.': '该商品没有启用套装。即使买家没有在商品页勾选订阅，只要命中本计划，结账也按订阅走。',
      'Clear selected product': '清除已选商品',
      'No product selected': '未选择商品',
      'Subscribed tier': '订阅档位',
      'How the Subscribe & Save options look on this product\'s page.': '“订阅省”选项在该商品页上的展示样式。',
      'One product can have only one active subscription plan on the storefront. Draft/deactivated plans can be kept.': '每个商品在店铺前台只能有一个启用中的订阅。停用的订阅可以保留。',
      'Customers can\'t cancel before this many charges. 0 = cancel anytime.': '在达到该期数前买家不能取消。0 表示随时可取消。',
      'From the selected bundle tier': '来自选中的套装档位',
      'From the product': '来自商品',
      'Replace current active plan?': '要替换当前已启用的订阅吗？',
      'Replace and activate': '替换并启用',
      'Add subscription': '添加订阅',
      'Activated': '已启用',
      'Deactivated': '已停用',
      'Create subscription offers in BestCheckout. Shopify subscription apps are not imported.': '在 BestCheckout 创建订阅。不会从 Shopify 订阅应用导入。',
      'Recreate any offer you still want from Shopify, Appstle, Skio, or Kaching. With an active Bundle, shoppers pick One-time or Subscribe & Save on the product page. Without a Bundle, checkout follows the shopper\'s subscribe checkbox only when this plan is active.': 'Shopify、Appstle、Skio、Kaching 里的订阅请在这里重新创建。有启用套装时，买家在商品页购买选项里选一次性或订阅省。没有套装则不接管商品页；买家已勾选订阅且本计划已启用，结账才按订阅走。',
      'No subscriptions yet. Add a subscription to offer Subscribe & Save.': '还没有订阅。添加一条订阅即可提供订阅省。',
      'subscriptions created in BestCheckout': '条在 BestCheckout 创建的订阅',
      'Sync Shopify selling plans, or create a checkout-only plan that stays off the product page.': '可同步 Shopify 订阅，也可在这里创建订阅。有套装的商品会出现在商品页买盒。',
      'Sync Shopify subscriptions, or create a checkout-only subscription that stays off the product page.': '可同步 Shopify 订阅，也可在这里创建订阅。有套装的商品会出现在商品页买盒。',
      'Refresh Shopify subscriptions, or create a checkout-only subscription that stays off the product page.': '可刷新 Shopify 订阅，也可创建订阅。有套装的商品会出现在商品页买盒。',
      'Import Shopify Selling Plans for regular products. Products with an active Bundle show One-time / Subscribe & Save on the product page.': 'Shopify Selling Plan 导入只服务没有套装的普通商品。有启用套装的商品，买盒会显示一次性购买 / 订阅省。',
      'Shopify Selling Plan import still covers regular products without a Bundle (checkout intercept). Products with an active Bundle no longer need a Shopify Selling Plan to show Subscribe & Save on the product page.': 'Shopify Selling Plan 导入仍服务没有套装的普通商品（结账拦截）。有启用套装的商品不再依赖 Shopify Selling Plan，也能在商品页买盒出现订阅。',
      'Shopify-imported subscriptions stay on the product page. Subscriptions created in BestCheckout appear at checkout only. Multipack prices belong in Bundles.': '有启用套装的商品，订阅会出现在商品页买盒，不再依赖 Shopify Selling Plan。没有套装的普通商品仍走结账拦截。',
      'Product-level subscriptions imported from Shopify': '从 Shopify 导入的商品级订阅',
      'Shopify Selling Plans for regular products without a Bundle': '为没有套装的普通商品导入的 Shopify Selling Plan',
      'Subscriptions refreshed from Shopify': '已从 Shopify 刷新订阅',
      'This subscription was not found': '找不到这条订阅。',
      'No subscriptions yet. Refresh Shopify or add a checkout-only subscription.': '还没有订阅。请刷新 Shopify，或添加一条仅结账页订阅。',
      'No subscriptions yet. Refresh Shopify or add a subscription.': '还没有订阅。请刷新 Shopify，或添加一条订阅。',
      'Add subscription': '添加订阅',
      'Create subscription': '创建订阅',
      'Edit subscription': '编辑订阅',
      'View subscription': '查看订阅',
      'Back': '返回',
      'Save subscription': '保存订阅',
      'Delete subscription': '删除订阅',
      'Subscription name': '订阅名称',
      'Subscription ID': '订阅 ID',
      'Subscription details': '订阅详情',
      'Search subscription name': '搜索订阅名称',
      'Search subscription ID': '搜索订阅 ID',
      'Product title': '商品标题',
      'Shopify product ID': 'Shopify 商品 ID',
      'Search product title': '搜索商品标题',
      'Search Shopify product ID': '搜索 Shopify 商品 ID',
      'Search SKU': '搜索 SKU',
      'Refresh subscriptions': '刷新订阅',
      'Please enter a subscription name.': '请输入订阅名称。',
      'Shopify imported subscriptions are read-only here. Change them in Shopify or the subscription app, then refresh.': '从 Shopify 导入的订阅在这里只能查看。请到 Shopify 或订阅应用里修改，然后刷新。',
      'Bind a product. If that product has an active Bundle, shoppers see One-time / Subscribe & Save on the product page. Otherwise it is offered at checkout only.': '绑定商品。该商品有启用中的套装时，买家在商品页选择一次性购买或订阅省；否则只在结账拦截中提供。',
      'This imported subscription already appears on the Shopify product page.': '若该商品有启用中的套装，买盒会显示一次性购买 / 订阅省。',
      'BestCheckout does not write this subscription to Shopify. Buyers will not see it on the product page.': '有启用套装时，买家在商品页买盒选择订阅；没有套装时，只在结账拦截里出现。',
      'Checkout applies this subscription when the cart contains this product.': '购物车包含该商品时，结账会套用这条订阅。',
      'This product has an active Bundle. Shoppers pick One-time or Subscribe & Save on the product page. Price is the current pack × this discount.': '该商品有启用中的套装。买家在商品页选择一次性购买或订阅省。价格为当前档位价 × 订阅折扣。',
      'This product has an active Bundle. Activate this plan to show One-time / Subscribe & Save on the product page.': '该商品有启用中的套装。启用本计划后，商品页买盒会出现一次性购买 / 订阅省。',
      'This product has no active Bundle, so BestCheckout does not take over the product page. Checkout follows the shopper\'s subscribe checkbox only when this plan is active.': '该商品没有启用套装，不接管商品页。买家已勾选订阅且本计划已启用，结账才按订阅走，否则一次性。',
      'Shown on product page': '展示在商品页',
      'Product page + Checkout': '商品页 + 结账',
      'One-time Purchase': '一次性购买',
      'Subscribe & Save': '订阅省',
      'Product page preview': '商品页预览',
      'Imported Shopify subscriptions stay read-only.': '从 Shopify 导入的订阅在这里只能查看。',
      'Delete this checkout-only subscription? Checkout will stop offering it.': '删除这条仅结账页订阅？结账将不再提供该优惠。',
      'Delete this subscription? Checkout will stop offering it.': '删除这条订阅？结账将不再提供该优惠。',
      'Subscription list': '订阅列表',
      'Refresh': '刷新',
      'Ready to use': '可用',
      'Product not synced': '商品未同步',
      'Not used': '未使用',
      'Selling plan': '订阅',
      'Interval': '周期',
      'Discount': '折扣',
      'Source app': '来源应用',
      'View subscriptions': '查看订阅',
      'Refresh selling plans': '刷新订阅',
      'Add plan': '添加订阅',
      'Edit plan': '编辑订阅',
      'Create plan': '创建订阅',
      'Save plan': '保存订阅',
      'Checkout only': '仅结账页',
      'Product page + checkout': '商品页 + 结账',
      'Product page + Checkout': '商品页 + 结账',
      'Product page': '商品页',
      'Shown on product page': '展示在商品页',
      'Shown on': '展示位置',
      'BestCheckout': 'BestCheckout',
      'Source': '来源',
      'Plan name': '订阅名称',
      'Shopify product': 'Shopify 商品',
      'View product page': '查看商品页',
      'Opens this product on your Shopify store.': '在 Shopify 店铺打开该商品页。',
      'Plan details': '订阅详情',
      'Shown as the subscription line in checkout.': '只用于后台列表，不会出现在结账行。',
      'Used in the BestCheckout list only. Checkout shows Delivery every {interval}, not this name.': '只用于 BestCheckout 后台列表。结账行按周期拼接，例如 Delivery every 1 month，不会显示这个名称。',
      'e.g. Subscribe & save': '例如 Subscribe & save',
      'Every': '每',
      'Add product': '添加商品',
      'Change': '更换',
      'No product selected': '未选择商品',
      'Checkout preview': '结账预览',
      'Billing interval': '计费周期',
      'This offer stays off the Shopify product page.': '该商品没有启用中的套装，订阅只在结账拦截中提供。',
      'This imported plan already appears on the Shopify product page.': '这条导入订阅已经出现在 Shopify 商品详情页。',
      'Create a checkout-only subscription that shoppers see after they start checkout.': '创建一个只在结账页出现的订阅，买家进入结账后才会看到。',
      'Shopify imported plans are read-only here. Change them in Shopify or the subscription app, then refresh.': '从 Shopify 导入的订阅在这里只能查看。请到 Shopify 或订阅应用里修改，然后刷新。',
      'Please enter a plan name.': '请输入订阅名称。',
      'Select a Shopify product.': '请选择一个 Shopify 商品。',
      'Interval must be at least 1.': '周期间隔必须不小于 1。',
      'Enter a discount greater than 0.': '请输入大于 0 的折扣。',
      'Percentage discount cannot exceed 100.': '百分比折扣不能超过 100。',
      'All sources': '全部来源',
      'All visibility': '全部展示位置',
      'Plan ID': '订阅 ID',
      'Search plan name': '搜索订阅名称',
      'Search product': '搜索商品',
      'Search plan ID': '搜索订阅 ID',
      'Reset': '重置',
      'Shopify': 'Shopify',
      '% off': '% 折扣',
      '$ off': '金额折扣',
      'Manage the transactional messages your store sends automatically.': '管理店铺自动发送的事务邮件。',
      'Sender identity': '发件身份',
      'Manage sender identity': '管理发件身份',
      'Verified': '已验证',
      'Reply-to': '回复地址',
      'Leave blank to use your store service email.': '留空时，默认使用店铺服务邮箱。',
      'Verified sending domain': '已验证发件域名',
      'Sending domain': '发件域名',
      'Store default sending domain': '店铺默认发件域名',
      'Branded sending domain': '品牌发件域名',
      'Add branded sending domain': '添加品牌发件域名',
      'Use a subdomain such as <b>mail.yourdomain.com</b>. We will show the verification records after you add it.': '使用如 <b>mail.yourdomain.com</b> 的子域名。添加后，我们会展示需要配置的验证记录。',
      'This domain is created for your store and is ready to send transactional email.': '此域名由系统为你的店铺生成，可立即发送事务邮件。',
      'Use your own domain to make your sender easier for customers to recognize. When it is verified, it replaces the default sender automatically.': '使用自己的域名，提高顾客对发件人的品牌识别度。验证成功后，会自动替换默认发件域名。',
      'This domain is used automatically for transactional email.': '此域名当前自动用于发送事务邮件。',
      'Correct the DNS records, then verify again.': '请修正 DNS 记录后重新验证。',
      'DNS records were not found. Correct them, then check again.': '未检测到 DNS 记录。请修正后再次验证。',
      'DNS verification failed.': 'DNS 验证失败。',
      'We could not find the DNS records. Review them, then try again.': '未检测到 DNS 记录。请检查记录后再次验证。',
      'Sending domain verified and activated': '发件域名已验证并自动启用。',
      'Add the DNS records to complete verification.': '请添加 DNS 记录以完成验证。',
      'Status': '状态',
      'Used for transactional email': '用于发送事务邮件',
      'Available after activation': '设为当前发件域名后可用',
      'Active sender domain': '当前发件域名',
      'Used by': '当前用于',
      'Waiting for sender-domain verification': '等待发件域名验证',
      'DNS records required for this candidate domain': '此候选域名需要配置 DNS 记录',
      'Ready to use as active sender domain': '可设为当前发件域名',
      'Not verified': '未验证',
      'BestCheckout default': 'BestCheckout 默认',
      'BestCheckout default sender domain': 'BestCheckout 默认发件域名',
      'Platform-managed sender domain': '平台托管发件域名',
      'Platform-generated default sender domain': '平台自动生成的默认发件域名',
      'BestShopio is verifying this default domain. No DNS action is required.': 'BestShopio 正在验证此默认域名，无需配置 DNS。',
      'Customer emails can send through this default domain.': '客户邮件可通过此默认域名立即发送。',
      'Customer emails stay off until a sender domain is verified.': '发件域名验证完成前，客户邮件保持关闭。',
      'This address will be ready after the sender domain is verified.': '发件域名验证完成后，此地址即可使用。',
      'The address uses the active BestCheckout default domain:': '发件地址使用当前 BestCheckout 默认域名：',
      'BestCheckout provisions this address for your store. Switch to a verified custom domain to edit the address prefix.': 'BestCheckout 已为你的店铺生成此发件地址。切换到已验证的自定义域名后，可编辑地址前缀。',
      'BestShopio creates a default sender domain during store setup and verifies it automatically. Add a custom domain only if you want to replace the default sender domain.': 'BestShopio 会在建店时自动生成并验证默认发件域名。只有需要替换默认发件域名时，才添加自定义域名。',
      'BestShopio creates a platform-managed default sender domain during store setup. It can send transactional email immediately. Add a custom domain only if you want to replace the default sender domain.': 'BestShopio 会在建店时自动生成平台托管的默认发件域名，可立即发送事务邮件。只有需要替换默认发件域名时，才添加自定义域名。',
      'Verify a sender domain before enabling email notifications.': '请先验证一个发件域名，再启用邮件通知。',
      'Add these records exactly at your DNS provider. Verification happens asynchronously; this prototype does not mark a pending domain as verified.': '请在你的 DNS 服务商处逐条添加这些记录。验证会异步完成；此原型不会将待验证域名标记为已验证。',
      'Checkout customer emails': '结账顾客邮件',
      'Final order confirmation': '最终订单确认',
      'Order refund': '订单退款',
      'Sent once after payment and every Upsell or Downsell decision are complete.': '付款成功且所有 Upsell / Downsell 决策完成后，仅发送一次。',
      'Configure the sender name and reply-to address customers see on your emails.': '设置顾客在邮件中看到的发件人名称和回复地址。',
      'From identity': '发件身份信息',
      'Sender address': '发件地址',
      'Sending domains': '发件域名',
      'Add domain': '添加域名',
      'Invoice': '发票',
      'Download PDF': '下载 PDF',
      'The order details, invoice and customer information are included automatically. You can use {{customer.first_name}} and {{order.number}} in this copy.': '订单明细、发票和客户信息会自动附带。正文中可使用 {{customer.first_name}} 和 {{order.number}}。',
      'Add these DNS records at your DNS provider. Verification will continue automatically after the records are found.': '请在你的 DNS 服务商处添加以下记录。检测到记录后会自动继续验证。',
      'Copy': '复制',
      'DNS record copied': 'DNS 记录已复制',
      'Waiting for DNS': '等待 DNS',
      'Active sender domain': '当前发件域名',
      'Use as active': '设为当前域名',
      'View DNS records': '查看 DNS 记录',
      'Email title': '邮件标题',
      'Message': '邮件正文',
      'Record test preview': '记录测试预览',
      'Send test': '发送测试邮件',
      'Edit code': '编辑代码',
      'Notifications': '通知',
      'Edit': '编辑',
      'Localize': '本地化',
      'Template variables': '模板变量',
      'Available variables': '可用变量',
      'Click a variable to insert it at the cursor. Blocks are inserted into the email body.': '点击变量可插入到光标处；预置区块会插入邮件正文。',
      'Only the variables and blocks listed here are supported.': '仅支持此处列出的变量和区块。',
      'Customer': '顾客',
      'Store': '店铺',
      'Order': '订单',
      'Order amounts': '订单金额',
      'Addresses': '地址',
      'Refund': '退款',
      'Prebuilt blocks': '预置区块',
      'Variable inserted': '变量已插入',
      'Variable copied': '变量已复制',
      'Email subject': '电子邮件主题',
      'Email body (HTML)': '电子邮件正文（HTML）',
      'Use Preview to check the rendered email.': '使用“预览”检查渲染后的邮件。',
      'You can use supported customer, order, and store variables in this template. Order, tracking, invoice, and address blocks are rendered safely when the email is sent.': '可在模板中使用受支持的顾客、订单和店铺变量。订单、物流、发票和地址区块会在发送时安全渲染。',
      'Add another store language to create a localized template.': '添加其他店铺语言后，即可创建本地化模板。',
      'Send test email': '发送测试邮件',
      'Recipient': '收件人',
      'Shown in the customer inbox for every transactional message.': '显示在每一封事务邮件的顾客收件箱中。',
      'Customer replies go to this address.': '顾客回复会发送到此地址。',
      'Save sender identity': '保存发件身份',
      'The email delivery service supplies the DNS records when you add a candidate domain. Domains cannot be edited; add a new candidate, verify it, then make it active.': '添加候选域名后，邮件发送服务会提供 DNS 记录。域名创建后不可编辑；如需修改，请新建候选域名、完成验证后再设为当前域名。',
      'Add sending domain': '添加发件域名',
      'Create DNS records': '生成 DNS 记录',
      'Domain': '域名',
      'Remove sending domain?': '移除发件域名？',
      'Remove domain': '移除域名',
      'Remove': '移除',
      'Remove this sending domain?': '移除此发件域名？',
      'Removing this domain cancels its verification. You can add a different domain afterwards.': '移除后会取消该域名的验证。随后可以添加其他发件域名。',
      'Complete the sender identity fields': '请填写完整的发件身份信息',
      'Sender identity saved': '发件身份已保存',
      'Active sender domain updated': '当前发件域名已更新',
      'Sending domain removed': '发件域名已移除',
      'Enter a valid domain': '请输入有效域名',
      'This sending domain is already added': '该发件域名已添加',
      'Send a test email with sample order data to check the recipient and message layout.': '向指定地址发送一封包含示例订单数据的测试邮件，用于检查收件人和邮件版式。',
      'Test email sent': '测试邮件已发送',
      'Set up your sending domain': '设置发件域名',
      'Automatic setup': '自动设置',
      'Recommended · no records to copy': '推荐 · 无需手动添加记录',
      'Connect a supported DNS provider and BestCheckout adds the verification records automatically.': '连接受支持的 DNS 服务商后，BestCheckout 会自动添加验证记录。',
      'Connect DNS provider': '连接 DNS 服务商',
      'Manual setup': '手动设置',
      'For another DNS provider': '适用于其他 DNS 服务商',
      'Add the CNAME and TXT records yourself. We’ll verify the domain after the records are found.': '自行添加 CNAME 和 TXT 记录。检测到记录后，我们会验证该域名。',
      'View DNS records': '查看 DNS 记录',
      'Hide DNS records': '收起 DNS 记录',
      'Verification records': '验证记录',
      'Check verification': '检查验证',
      'Choose the provider that manages DNS for your sending domain. We’ll add the email verification records after you authorize it.': '选择管理发件域名 DNS 的服务商。授权后，我们会添加邮件验证记录。',
      'DNS provider connected': 'DNS 服务商已连接',
      'DNS provider': 'DNS 服务商',
      'Connect': '连接',
      'Advertising & analytics': '广告数据',
      'Keep your checkout conversion data connected to Meta and Google.': '让你的结账转化数据持续回传至 Meta 和 Google。',
      'Automatic setup is active': '自动设置已启用',
      'Existing verified configuration is used automatically for new BestCheckout sessions.': '已验证的现有配置会自动用于新的 BestCheckout 结账会话。',
      'Check connection': '检查连接',
      'No channels connected': '没有已连接的渠道',
      '1 channel connected': '1 个渠道已连接',
      'Meta browser events active': 'Meta 浏览器事件已启用',
      'Meta needs attention': 'Meta 需要处理',
      'Meta not connected': 'Meta 未连接',
      'Connected automatically from your existing setup': '已根据现有设置自动连接',
      'Automatically adopted from your existing setup': '已自动复用现有设置',
      'No checkout events are sent to this destination.': '不会向此目标发送新的结账事件。',
      'Browser events': '浏览器事件',
      'Browser events active': '浏览器事件已启用',
      'Browser Pixel': '浏览器 Pixel',
      'Browser Pixel active': '浏览器 Pixel 已启用',
      'Detected storefront Pixel': '前台检测到的 Pixel',
      'Detected on your Shopify storefront': '已在 Shopify 店铺前台检测到',
      'Meta authorization': 'Meta 授权',
      'Authorized Meta data source': '已授权 Meta 数据源',
      'Authorized': '已授权',
      'Not needed': '无需授权',
      'Connect Meta': '连接 Meta',
      'Manage Meta': '管理 Meta',
      'Manage CAPI': '管理 CAPI',
      'Manage connection': '管理连接',
      'Add access token': '添加 Access Token',
      'Update access token': '更新 Access Token',
      'Add Conversions API access token': '添加 Conversions API Access Token',
      'Replace access token': '替换 Access Token',
      'Replace Conversions API access token': '替换 Conversions API Access Token',
      'Conversions API access token': 'Conversions API Access Token',
      'Save and verify': '保存并验证',
      'Update and verify': '更新并验证',
      'Manual access token': '手动填写的 Access Token',
      'Connected with a manually added access token': '已通过手动填写的 Access Token 连接',
      'Detected Pixel matched': '已匹配前台检测到的 Pixel',
      'Ready for access token': '可添加 Access Token',
      'Conversions API': 'Conversions API',
      'Conversions API connected': 'Conversions API 已连接',
      'Needs connection': '需要连接',
      'Browser only': '仅浏览器',
      'Exact Pixel match': 'Pixel 完全匹配',
      'Pixel match': 'Pixel 匹配',
      'Automatically adopted': '已自动复用',
      'Waiting for Meta authorization': '等待 Meta 授权',
      'Pixel mismatch': 'Pixel 不匹配',
      'Multiple Pixels detected': '检测到多个 Pixel',
      'No Pixel detected': '未检测到 Pixel',
      'Server events remain off until one matching Pixel is confirmed.': '在确认唯一匹配的 Pixel 前，服务端事件不会启用。',
      'Browser Pixel is active. Connect Meta to add server events.': '浏览器 Pixel 已启用。连接 Meta 后即可增加服务端事件。',
      'Browser Pixel is active. Add an access token to send server events.': '浏览器 Pixel 已启用。添加 Access Token 后即可发送服务端事件。',
      'No Meta Pixel was detected on the storefront.': '未在店铺前台检测到 Meta Pixel。',
      'A unique storefront Pixel is required before server events can be enabled.': '需先在店铺前台检测到唯一的 Pixel，才能启用服务端事件。',
      'A unique Measurement ID is required before GA4 server events can be enabled.': '需在店铺前台检测到唯一的 Measurement ID，才能启用 GA4 服务端事件。',
      'Storefront Pixel changed. Enter a new access token for the detected Pixel before server events can resume.': '店铺前台检测到的 Pixel 已变化；请为当前 Pixel 输入新的 Access Token，服务端事件才会恢复。',
      'Storefront Measurement ID changed. Enter a new API secret for the detected Measurement ID before server events can resume.': '店铺前台检测到的 Measurement ID 已变化；请为当前 Measurement ID 输入新的 API Secret，服务端事件才会恢复。',
      'Please enter a new access token for the detected Pixel.': '请为当前检测到的 Pixel 输入新的 Access Token。',
      'Please enter a new API secret for the detected Measurement ID.': '请为当前检测到的 Measurement ID 输入新的 API Secret。',
      'Add an access token to enable server events.': '添加 Access Token 后即可启用服务端事件。',
      'Browser events continue. Add an access token to also send server-side Purchase and refund events.': '浏览器事件会继续发送。添加 Access Token 后还会发送服务端的 Purchase 和退款事件。',
      'Paste the access token from Meta Events Manager. This is optional: browser events keep sending if you leave it blank.': '粘贴 Meta Events Manager 中的 Access Token。这是可选项；留空时浏览器事件会继续发送。',
      'You can view and copy the saved access token in Manage CAPI.': '可在“管理 CAPI”中查看并复制已保存的 Access Token。',
      'Select the access token to copy it.': '可选中 Access Token 后复制。',
      'Please enter a Conversions API access token.': '请输入 Conversions API Access Token。',
      'Access token saved. Server events are connected for the detected Pixel.': 'Access Token 已保存，服务端事件已连接到前台检测到的 Pixel。',
      'Access token updated. Server events remain connected for the detected Pixel.': 'Access Token 已更新，服务端事件会继续连接到前台检测到的 Pixel。',
      'Browser Pixel and server events use the same matched Pixel.': '浏览器 Pixel 与服务端事件使用同一个已匹配的 Pixel。',
      'Browser events continue while server events are not connected.': '服务端事件未连接时，浏览器事件会继续发送。',
      'Server event source': '服务端事件来源',
      'Existing server connection': '现有服务端连接',
      'Connected through Meta authorization': '已通过 Meta 授权连接',
      'Last CAPI response': '最近 CAPI 响应',
      'Meta connection': 'Meta 连接',
      'Disconnect server events': '断开服务端事件',
      'Disconnecting server events keeps the Browser Pixel active.': '断开服务端事件不会影响浏览器 Pixel。',
      'Google measurement and container IDs are read from the active configuration.': 'Google 衡量 ID 和 GTM 容器 ID 来自当前启用的配置。',
      'Connect a Meta Business and data source. BestCheckout enables server events only when one authorized Pixel matches the Pixel detected on your storefront.': '连接 Meta 商务资产和数据源。仅当一个已授权 Pixel 与店铺前台检测到的 Pixel 匹配时，BestCheckout 才会启用服务端事件。',
      'Continue to Meta': '继续前往 Meta',
      'Meta authorized. Pixel matched and server events are connected.': 'Meta 已授权，Pixel 已匹配，服务端事件已连接。',
      'Connection check complete. Browser Pixel and server events match.': '连接检查完成，浏览器 Pixel 与服务端事件已匹配。',
      'Pixel detected. Connect Meta to enable server events.': '已检测到 Pixel。连接 Meta 后可启用服务端事件。',
      'Pixel detected. Add an access token to enable server events.': '已检测到 Pixel。添加 Access Token 后可启用服务端事件。',
      'Meta authorization does not match the Pixel detected on your storefront.': 'Meta 授权资产与店铺前台检测到的 Pixel 不匹配。',
      'Server events': '服务端事件',
      'Server events connected': '服务端事件已连接',
      'GA4 event delivery': 'GA4 事件投递',
      'GTM event delivery': 'GTM 事件投递',
      'GA4 measurement ID': 'GA4 衡量 ID',
      'GTM container': 'GTM 容器',
      'GA4 server events': 'GA4 服务端事件',
      'Needs API secret': '需要 API Secret',
      'Configured': '已配置',
      'API secret (Measurement Protocol)': 'API Secret（Measurement Protocol）',
      'Add API secret': '添加 API Secret',
      'Update API secret': '更新 API Secret',
      'Manage API secret': '管理 API Secret',
      'Add GA4 Measurement Protocol API secret': '添加 GA4 Measurement Protocol API Secret',
      'Replace GA4 Measurement Protocol API secret': '替换 GA4 Measurement Protocol API Secret',
      'This enables GA4 server-side events through Measurement Protocol.': '配置后会通过 Measurement Protocol 启用 GA4 服务端事件。',
      'Please enter a Measurement Protocol API secret.': '请输入 Measurement Protocol API Secret。',
      'Measurement Protocol API secret saved. GA4 server-side events are connected.': 'Measurement Protocol API Secret 已保存，GA4 服务端事件已连接。',
      'Measurement Protocol API secret updated. GA4 server-side events remain connected.': 'Measurement Protocol API Secret 已更新，GA4 服务端事件会继续连接。',
      'GA4 browser events and GTM events are active separately. Add an API secret to send GA4 server-side events.': 'GA4 浏览器事件和 GTM 事件分别启用。添加 API Secret 后，可发送 GA4 服务端事件。',
      'GA4 browser events, GA4 server-side events, and GTM events are active separately.': 'GA4 浏览器事件、GA4 服务端事件、GTM 事件均分别启用。',
      'Events are sent directly to GA4': '事件直接发送至 GA4',
      'Events are sent to GTM': '事件发送至 GTM',
      'GA4 and GTM receive their own event streams from BestCheckout.': 'GA4 与 GTM 分别接收来自 BestCheckout 的独立事件流。',
      'Last delivery': '最近投递',
      'Test': '测试',
      'Ready for a test event': '可发送测试事件',
      'Connection is active for new checkout sessions.': '连接已对新的结账会话生效。',
      'Send test event': '发送测试事件',
      'Reconnect': '重新连接',
      'Not connected': '未连接',
      'Needs attention': '需要处理',
      'Events sent by BestCheckout': '由 BestCheckout 发送的事件',
      'Event mapping is managed automatically. You never need to select individual checkout events.': '事件映射由系统自动管理，无需逐项选择结账事件。',
      'What BestCheckout sends': 'BestCheckout 会发送的事件',
      'Once a tag is detected, BestCheckout automatically sends the checkout events shown below. You never need to configure events one by one.': '检测到标签后，BestCheckout 会自动发送下方所列的结账事件，无需逐项配置。',
      'Browser events: Detected Meta Pixel, GA4, and GTM tags receive the matching browser events in the table.': '浏览器事件：检测到的 Meta Pixel、GA4 和 GTM 标签会接收下表对应的浏览器事件。',
      'Server Purchase: After you save a Meta access token or GA4 API secret, BestCheckout also sends completed purchases (Purchase) from the server; other checkout events stay browser-only. Within each destination, browser and server copies of the same order are counted once. Meta, GA4, and GTM each receive their own events.': '服务端 Purchase：保存 Meta Access Token 或 GA4 API Secret 后，BestCheckout 还会从服务端发送已完成购买（Purchase）；其余结账事件仅由浏览器发送。同一渠道内，同一笔订单的浏览器与服务端 Purchase 只计一次；Meta、GA4 和 GTM 会分别收到各自的事件。',
      'View coverage': '查看覆盖范围',
      'Shopify storefront keeps browsing, product, search and cart events. BestCheckout owns the checkout journey. When browser and server events are both used, Purchase is counted once per order.': 'Shopify 店铺前台继续负责浏览、商品、搜索和购物车事件。BestCheckout 负责结账流程；同时使用浏览器和服务端事件时，每笔订单的 Purchase 只计为一次。',
      'BestCheckout event': 'BestCheckout 事件',
      'Delivery': '投递方式',
      'Checkout started': '开始结账',
      'Contact information': '联系信息',
      'Shipping information': '配送信息',
      'Payment information': '支付信息',
      'Post-purchase offer': '购后优惠',
      'Browser event': '浏览器事件',
      'Server event': '服务端事件',
      'Browser + server · once per order': '浏览器 + 服务端 · 每笔订单一次',
      'Browser event · Meta CAPI not connected': '浏览器事件 · Meta CAPI 未连接',
      'Meta not sent · CAPI not connected': 'Meta 不会发送 · CAPI 未连接',
      'Meta not sent · No Pixel detected': 'Meta 不会发送 · 未检测到 Pixel',
      'Checkout session · once': '结账会话 · 一次',
      'Completed purchase': '购买',
      'Shopify storefront keeps browsing, product, search and cart events. BestCheckout owns the checkout journey. Browser Pixel sends checkout events now. Connect Meta before Meta server-side Purchase and refund events are sent.': 'Shopify 店铺前台继续负责浏览、商品、搜索和购物车事件。BestCheckout 负责结账流程；当前由浏览器 Pixel 发送结账事件。连接 Meta 后，才会发送 Meta 服务端的 Purchase 和退款事件。',
      'Shopify storefront keeps browsing, product, search and cart events. BestCheckout owns the checkout journey. Browser Pixel sends checkout events now. Add an access token before Meta server-side Purchase and refund events are sent.': 'Shopify 店铺前台继续负责浏览、商品、搜索和购物车事件。BestCheckout 负责结账流程；当前由浏览器 Pixel 发送结账事件。添加 Access Token 后，才会发送 Meta 服务端的 Purchase 和退款事件。',
      'Shopify storefront keeps browsing, product, search and cart events. BestCheckout owns the checkout journey. No Meta events are sent until a storefront Pixel is detected and Meta is connected.': 'Shopify 店铺前台继续负责浏览、商品、搜索和购物车事件。需先检测到前台 Pixel 并连接 Meta，才会发送 Meta 事件。',
      'Shopify storefront keeps browsing, product, search and cart events. BestCheckout owns the checkout journey. No Meta events are sent until a storefront Pixel is detected.': 'Shopify 店铺前台继续负责浏览、商品、搜索和购物车事件。需先检测到前台 Pixel，才会发送 Meta 事件。',
      'Disconnect': '断开连接',
      'Disconnecting this destination will stop sending new BestCheckout checkout events. This does not resend or change past orders.': '断开后将停止向此目标发送新的 BestCheckout 结账事件，不会补发或改变过去的订单。',
      'Connection check complete. Existing setup remains active.': '连接检查完成，现有设置保持启用。',
      'Multiple Pixels were detected. CAPI remains off until one matching Pixel is confirmed.': '检测到多个 Pixel。在确认唯一匹配的 Pixel 前，CAPI 不会启用。',
      'No Meta Pixel was detected. No Meta events are being sent.': '未检测到 Meta Pixel。不会发送 Meta 事件。',
      'Test event recorded just now': '测试事件刚刚记录',
      'Connect Meta, GA4 and GTM for BestCheckout checkout events.': '分别连接 Meta、GA4 和 GTM，用于回传 BestCheckout 的结账事件。',
      'Meta Pixel & Conversions API': 'Meta Pixel 与 Conversions API',
      'Google Analytics 4': 'Google Analytics 4',
      'Google Tag Manager': 'Google Tag Manager',
      'Send checkout browser events through the detected Pixel. Add an access token for Conversions API.': '通过检测到的 Pixel 发送结账浏览器事件；添加 Access Token 后可启用 Conversions API。',
      'Send checkout events directly to GA4. Add an API secret for Measurement Protocol.': '直接向 GA4 发送结账事件；添加 API Secret 后可启用 Measurement Protocol。',
      'Send checkout events to the detected GTM container.': '向检测到的 GTM 容器发送结账事件。',
      'Storefront detection': '店铺前台检测',
      'Detected tag': '检测到的标签',
      'Detected on your Shopify storefront': '已在 Shopify 店铺前台检测到',
      'Detected from your Shopify storefront': '从 Shopify 店铺前台检测到',
      'No tag detected on your Shopify storefront': '未在 Shopify 店铺前台检测到标签',
      'Detected': '已检测到',
      'Needs confirmation': '需要确认',
      'Not detected': '未检测到',
      'Meta tracking': 'Meta 数据回传',
      'GA4 tracking': 'GA4 数据回传',
      'GTM tracking': 'GTM 数据回传',
      'Pixel ID': 'Pixel ID',
      'Detected Pixel ID': '检测到的 Pixel ID',
      'Storefront Pixel ID': '店铺前台 Pixel ID',
      'Measurement ID': 'Measurement ID',
      'Storefront Measurement ID': '店铺前台 Measurement ID',
      'Container ID': 'Container ID',
      'Storefront Container ID': '店铺前台 Container ID',
      'CAPI access token': 'CAPI Access Token',
      'CAPI not configured': 'CAPI 未配置',
      'Access token configured': 'Access Token 已配置',
      'API secret not configured': 'API Secret 未配置',
      'API secret configured': 'API Secret 已配置',
      'Browser events active': '浏览器事件已启用',
      'Browser and server events active': '浏览器与服务端事件已启用',
      'Server events off': '服务端事件未启用',
      'Not configured': '未配置',
      'Configure Meta': '配置 Meta',
      'Configure GA4': '配置 GA4',
      'Configure GTM': '配置 GTM',
      'Manage Meta tracking': '管理 Meta 数据回传',
      'Manage GA4': '管理 GA4',
      'Manage GTM': '管理 GTM',
      'Optional': '可选',
      'BestCheckout sends checkout events only to the destinations configured below. Detection helps you match the saved IDs with your Shopify storefront.': 'BestCheckout 只会向下方已配置的目标发送结账事件；前台检测帮助你核对已保存的 ID 是否与 Shopify 店铺一致。',
      'Detected and matched IDs are used for browser events. CAPI and GA4 server events start only after the corresponding credential is saved.': '前台检测且匹配的 ID 用于浏览器事件；CAPI 和 GA4 服务端事件仅在保存对应凭证后启用。',
      'Detected IDs are used automatically for browser events. CAPI and GA4 server events start only after the corresponding credential is saved.': '前台检测到的 ID 会自动用于浏览器事件；CAPI 和 GA4 服务端事件仅在保存对应凭证后启用。',
      'BestCheckout automatically sends checkout events to tags detected on your Shopify storefront.': 'BestCheckout 会自动向 Shopify 店铺前台检测到的标签发送结账事件。',
      'BestCheckout uses the detected Pixel for browser events. CAPI is enabled only when the saved Pixel ID matches it.': 'BestCheckout 使用检测到的 Pixel 发送浏览器事件；仅当已保存的 Pixel ID 与其一致时，才会启用 CAPI。',
      'BestCheckout uses the detected Pixel for browser events. Add an access token to also enable Conversions API.': 'BestCheckout 使用检测到的 Pixel 发送浏览器事件；添加 Access Token 后即可启用 Conversions API。',
      'BestCheckout uses the detected Measurement ID for checkout browser events. Add an API secret to also send GA4 server-side events.': 'BestCheckout 使用检测到的 Measurement ID 发送结账浏览器事件；添加 API Secret 后还会发送 GA4 服务端事件。',
      'BestCheckout uses the detected container for checkout events.': 'BestCheckout 使用检测到的容器发送结账事件。',
      'Please enter a Measurement ID.': '请输入 Measurement ID。',
      'Please enter a Container ID.': '请输入 Container ID。',
      'Please enter a Pixel ID.': '请输入 Pixel ID。',
      'This ID must match one of the IDs detected on your Shopify storefront.': '该 ID 必须与店铺前台检测到的任一 ID 匹配。',
      'The saved Pixel ID must match the unique Pixel detected on your storefront.': '已保存的 Pixel ID 必须与店铺前台唯一检测到的 Pixel 一致。',
      'Meta configuration saved.': 'Meta 配置已保存。',
      'GA4 configuration saved.': 'GA4 配置已保存。',
      'GTM configuration saved.': 'GTM 配置已保存。',
      'Disconnect Meta configuration?': '断开 Meta 配置？',
      'Disconnect GA4 configuration?': '断开 GA4 配置？',
      'Disconnect GTM configuration?': '断开 GTM 配置？',
      'Disconnecting this configuration keeps storefront detection visible.': '断开配置不会影响店铺前台检测结果。',
      'Meta configuration disconnected.': 'Meta 配置已断开。',
      'GA4 configuration disconnected.': 'GA4 配置已断开。',
      'GTM configuration disconnected.': 'GTM 配置已断开。',
      'App permissions': '应用权限',
      'Shopify API access scopes': 'Shopify API 权限范围',
      'Docs': '文档',
      'Required scopes': '所需权限',
      'Granted scopes': '已授予权限',
      'Missing scopes': '缺少的权限',
      'Review the Shopify scopes granted to this store.': '查看此店铺已授予的 Shopify 权限。',
      'Compare the required list with the scopes already granted to this store.': '对照此店铺已授予的权限和所需权限列表。',
      'Healthy': '健康',
      'Insufficient permissions': '权限不足',
      'All required permissions are granted. Downstream checkout, sync, and order write-back can run.': '所需权限已全部授予。下游结账、同步和订单回写可以正常进行。',
      'Some required permissions were not selected when this app was created. Downstream checkout, sync, or order write-back can fail until you re-authorize.': '创建应用时未勾选部分必需权限。重新授权前，下游结账、同步或订单回写可能失败。',
      'Needs re-authorization': '需要重新授权',
      'Ready for checkout': '可用于结账',
      'Re-authorize on Shopify': '在 Shopify 重新授权',
      'Opening Shopify to re-authorize this store': '正在打开 Shopify 以重新授权此店铺',
      'Copy': '复制',
      'Missing scopes copied': '缺少的权限已复制',
      'Granted scopes copied': '已授予权限已复制',
      'Products, variants & inventory': '商品、款式与库存',
      'Product selection, SKU, price, and inventory checks': '商品选择、SKU、价格和库存校验',
      'Collection selectors, collection rules, and product filters': '系列选择器、系列规则和商品筛选',
      'Customers & order history': '客户与历史订单',
      'Customer eligibility, tags, and returning-customer rules': '客户资格、标签和回头客规则',
      'Discounts & discount codes': '折扣与折扣码',
      'Automatic discounts, discount codes, and offer eligibility': '自动折扣、折扣码和优惠资格',
      'Shipping zones, rates & delivery profiles': '配送区域、运费与配送方案',
      'Accurate shipping calculation after the buyer enters an address': '买家填写地址后计算准确运费',
      'Store settings': '店铺设置',
      'Store currency, timezone, and brand defaults': '店铺币种、时区和品牌默认值',
      'All data synced · just now': '全部数据已同步 · 刚刚',
      'Syncing data…': '正在同步数据…',
      'Shopify data sync completed': 'Shopify 数据同步完成',
    }).addRules([
      { re: /^(\d+) of (\d+) required permissions granted$/, zh: function (m) { return '已授予 ' + m[1] + ' / ' + m[2] + ' 项必需权限'; } },
      { re: /^(\d+) mapped · (\d+) unmatched · last refresh (.+)$/, zh: function (m) {
        var when = m[3] === 'just now' ? '刚刚' : (/^(\d+) min ago$/.test(m[3]) ? (m[3].match(/^(\d+)/)[1] + ' 分钟前') : m[3]);
        return m[1] + ' 可用 · ' + m[2] + ' 商品未同步 · 上次刷新 ' + when;
      } },
      { re: /^All data synced · (.+)$/, zh: function (m) {
        var when = m[1] === 'just now' ? '刚刚' : (/^(\d+) min ago$/.test(m[1]) ? (m[1].match(/^(\d+)/)[1] + ' 分钟前') : m[1]);
        return '全部数据已同步 · ' + when;
      } },
      { re: /^([\d,]+) products$/, zh: function (m) { return m[1] + ' 个商品'; } },
      { re: /^([\d,]+) collections$/, zh: function (m) { return m[1] + ' 个系列'; } },
      { re: /^([\d,]+) customers$/, zh: function (m) { return m[1] + ' 位客户'; } },
      { re: /^(\d+) active$/, zh: function (m) { return m[1] + ' 个生效中'; } },
      { re: /^(\d+) profiles$/, zh: function (m) { return m[1] + ' 个方案'; } },
      { re: /^(\d+) plans$/, zh: function (m) { return m[1] + ' 个计划'; } },
      { re: /^Granted scopes: (.+)$/, zh: function (m) { return '已授予权限：' + m[1]; } },
      { re: /^(\d+) channels active$/, zh: function (m) { return m[1] + ' 个渠道已启用'; } },
      { re: /^(\d+) channels connected$/, zh: function (m) { return m[1] + ' 个渠道已连接'; } },
      { re: /^(\d+) min ago$/, zh: function (m) { return m[1] + ' 分钟前'; } },
      { re: /^Disconnect (Meta|Google)\?$/, zh: function (m) { return '断开 ' + m[1] + '？'; } },
      { re: /^(Meta|Google) is disconnected in this prototype\.$/, zh: function (m) { return m[1] + ' 已在此原型中断开连接。'; } },
      { re: /^(Meta|Google) is active for new checkout sessions\.$/, zh: function (m) { return m[1] + ' 已对新的结账会话启用。'; } },
      { re: /^(Meta|Google) test event recorded in this prototype\.$/, zh: function (m) { return m[1] + ' 测试事件已在此原型中记录。'; } },
    ]);
  }
  if (window.I18N && window.I18N.addRules) {
    window.I18N.addRules([
      { re: /^The address uses the active verified domain: @(.+)\.$/, zh: function (m) { return '发件地址使用当前已验证域名：@' + m[1] + '。'; } },
      { re: /^DNS records for (.+)$/, zh: function (m) { return m[1] + ' 的 DNS 记录'; } },
      { re: /^DNS records created for (.+)$/, zh: function (m) { return '已为 ' + m[1] + ' 生成 DNS 记录'; } },
      { re: /^Test email sent to (.+)$/, zh: function (m) { return '测试邮件已发送至 ' + m[1]; } }
    ]);
  }

  // ---- toast — use the same top-centred notification pattern as Purchase flows ----
  const toast = (msg, type, ms) => {
    const level = type || (/failed|error|失败/i.test(String(msg)) ? 'error' : 'success');
    const tone = level === 'error' ? '#ff4d4f' : level === 'warning' ? '#faad14' : '#52c41a';
    const glyph = level === 'error' ? '×' : level === 'warning' ? '!' : '✓';
    document.querySelectorAll('.set-message').forEach((message) => message.remove());
    const t = document.createElement('div');
    t.className = 'set-message ' + level;
    t.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);display:inline-flex;align-items:center;gap:8px;max-width:min(560px,calc(100vw - 48px));padding:9px 16px;background:#fff;color:rgba(0,0,0,.88);border-radius:8px;font-size:14px;line-height:1.45;z-index:300;box-shadow:0 6px 16px rgb(0 0 0 / 8%),0 3px 6px -4px rgb(0 0 0 / 12%),0 9px 28px 8px rgb(0 0 0 / 5%)';
    t.innerHTML = '<span aria-hidden="true" style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:' + tone + ';color:#fff;font-size:12px;font-weight:700;line-height:1;flex:none">' + glyph + '</span><span></span>';
    t.lastElementChild.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), ms || 2000);
  };

  // ---- confirm dialog (mirrors Ant Modal.confirm) ----
  const confirm = (opts) => modal({
    title: opts.title, width: opts.width || 460,
    body: '<div class="muted" style="font-size:13.5px;line-height:1.6">' + esc(opts.content) + '</div>',
    okText: opts.okText || 'OK', danger: opts.danger,
    onOk: (m, close) => { close(); opts.onOk && opts.onOk(); },
  });

  // ===== shared small builders (reuse theme classes) =====
  // Linked/Not linked dot pill (matches render.tsx tag-dot-success / tag-dot-bg)
  const linkedPill = (linked) => linked
    ? '<span class="pill pill-green"><span class="dot"></span>Linked</span>'
    : '<span class="pill pill-gray"><span class="dot"></span>Not linked</span>';

  const sectionTitle = (t, sub) =>
    '<div class="card-title">' + esc(t) + '</div>' + (sub ? '<div class="muted" style="font-size:12.5px;margin-top:2px">' + esc(sub) + '</div>' : '');

  // a soft grey inner block (mirrors the borderless .b-c rows in the admin: #f7f8fb, no border)
  const block = (inner, bg) => '<div class="b-c" style="padding:14px 16px' + (bg ? ';background:' + bg : '') + '">' + inner + '</div>';

  // an Ant-style Switch (visual)
  let sw = 0;
  const toggle = (on, label) => {
    const id = 'sw' + (++sw);
    return '<label class="set-switch' + (on ? ' on' : '') + '" data-toggle="' + id + '"' + (label ? ' aria-label="' + esc(label) + '"' : '') + '><span class="set-knob"></span></label>';
  };

  // ===========================================================================
  // PAINT: shell renders the sidebar + "Settings" bar; we render ONLY the active
  // sub-page content into #root. All settings pages use the same readable
  // centered width; edit-like forms keep the narrower .set-narrow variant.
  // ===========================================================================
  // `centered` pages mirror the real admin's centered w-[860px] forms.
  function paint(bodyHtml, centered) {
    const wrap = centered === 'full'
      ? bodyHtml
      : '<div class="set-page' + (centered ? ' set-narrow' : '') + '">' + bodyHtml + '</div>';
    const frag = document.createElement('div');
    frag.innerHTML = '<style>' + STYLES + '</style>' + wrap;
    if (window.I18N && window.I18N.apply) window.I18N.apply(frag);
    root.replaceChildren();
    while (frag.firstChild) root.appendChild(frag.firstChild);
    // wire generic toggles (visual only)
    root.querySelectorAll('[data-toggle]').forEach((el) => el.onclick = () => el.classList.toggle('on'));
    // image upload tiles → open the OS file chooser (Store logo/ico/no-data, Checkout logo)
    root.querySelectorAll('.up-tile').forEach((el) => el.onclick = () => openFilePicker());
  }

  // open the native local-file chooser (prototype: selection is visual only)
  function openFilePicker(options) {
    const opts = options || {};
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = opts.accept == null ? 'image/png,image/jpeg,image/svg+xml,.ico' : opts.accept;
    inp.style.display = 'none';
    inp.onchange = () => {
      const f = inp.files && inp.files[0];
      if (f) {
        if (opts.onSelected) opts.onSelected(f);
        else toast('Selected ' + f.name);
      }
      inp.remove();
    };
    document.body.appendChild(inp);
    inp.click();
  }

  // a Page-style header (title + optional description + optional right slot)
  const pageHead = (title, sub, rightHtml) =>
    '<div class="flex items-end justify-between mb-4" style="gap:12px">' +
      '<div><div class="page-title" style="font-size:20px">' + esc(title) + '</div>' +
        (sub ? '<div class="muted" style="font-size:13px;margin-top:2px">' + esc(sub) + '</div>' : '') + '</div>' +
      '<div class="flex items-center gap-2">' + (rightHtml || '') + '</div>' +
    '</div>';

  const updateBtn = '<button class="btn btn-primary" data-act="save">Update</button>';

  // editable text field for a modal. `secret` only adds a "masked" note — the
  // value itself is always masked in DATA for secret fields.
  function field(label, value, placeholder, opts) {
    opts = opts || {};
    const v = value || '';
    const req = opts.optional ? '' : ' <span style="color:var(--err)">*</span>';
    const learn = opts.learnMore ? '<a class="lnk" href="' + esc(opts.learnMore) + '" target="_blank" rel="noreferrer" style="font-weight:400;float:right">Learn more</a>' : '';
    const addon = opts.addonBefore
      ? '<div class="set-addon"><span class="set-addon-prefix">' + esc(opts.addonBefore) + '</span><input class="input" value="' + esc(v) + '" placeholder="' + esc(placeholder || '') + '" style="border-top-left-radius:0;border-bottom-left-radius:0" /></div>'
      : '<input class="input" value="' + esc(v) + '" placeholder="' + esc(placeholder || '') + '" />';
    return '<div style="margin-bottom:12px"><div class="ctrl-label" style="text-transform:none;margin-bottom:6px">' + esc(label) + req + learn + '</div>' +
      addon +
      (opts.secret && v ? '<div class="muted" style="font-size:11.5px;margin-top:4px">Stored securely · value is masked</div>' : '') +
      (opts.hint ? '<div class="muted" style="font-size:11.5px;margin-top:4px">' + esc(opts.hint) + '</div>' : '') +
      '</div>';
  }

  // PC + Mobile preview modal (NoDataPreviewModal / checkout preview modal)
  function openPreviewModal(title) {
    modal({ title: title, width: 760, okText: 'Complete', hideCancel: true,
      body:
        '<div style="display:grid;grid-template-columns:3fr 2fr;gap:20px">' +
          '<div><div class="text-sm" style="text-align:center;font-weight:600;color:var(--ink);margin-bottom:10px">PC Display</div>' +
            '<div class="preview-frame" style="height:230px"><span class="muted">Storefront PC preview</span></div></div>' +
          '<div><div class="text-sm" style="text-align:center;font-weight:600;color:var(--ink);margin-bottom:10px">Mobile Display</div>' +
            '<div class="preview-frame" style="height:230px"><span class="muted">Mobile preview</span></div></div>' +
        '</div>',
      onOk: (m, close) => close() });
  }

  // ===========================================================================
  // TAB 1 — BASE  ("Basic settings", centered w-860)
  //   render.tsx: Store information / Product information / Order information /
  //   Login through social media (Google only). One Update btn.
  // ===========================================================================
  function renderBase() {
    const b = D.base;

    const uploadCard = (u, label, desc, previewTitle) => {
      const tile = u.set
        ? '<div class="up-tile filled"><span class="up-ico">' + I.image + '</span><span class="up-name">' + esc(u.name) + '</span>' +
            '<button class="up-x" title="Remove">' + I.x + '</button></div>'
        : '<div class="up-tile"><span class="up-plus">' + I.plus + '</span><span class="up-add">Add images</span></div>';
      return block(
        '<div class="text-sm" style="font-weight:600;color:var(--ink);margin-bottom:2px">' + esc(label) + '</div>' +
        '<div class="muted" style="font-size:12.5px;margin-bottom:10px">' + esc(desc) +
          ' <a class="lnk" data-preview="' + esc(previewTitle) + '">Preview display here.</a>' +
          ' Recommended size: ' + esc(u.rec) + ', format: ' + esc(u.format) + '.</div>' +
        tile
      );
    };

    const fontTags = b.store.fonts.map((f) =>
      '<span class="field-pill">' + esc(f) + ' <span class="x" data-font="' + esc(f) + '">&times;</span></span>').join('');

    // V1.129 §7.4 Store: editable Store name (0/30) + read-only url / currency / time zone
    const sd = b.store.details || { name: 'Lavender Labs', url: 'lavender-labs.myshopify.com', currency: 'USD $', timezone: 'GMT-04:00' };
    const detailRow = (label, value) =>
      '<div class="flex items-center gap-3"><span class="text-sm" style="font-weight:600;color:var(--ink);min-width:140px">' + esc(label) + '</span>' +
      '<span class="muted" style="font-size:13px">' + esc(value) + '</span></div>';
    const storeDetailsBlock = block(
      '<div class="flex flex-col gap-4">' +
        '<div>' +
          '<div class="flex items-center justify-between" style="margin-bottom:6px">' +
            '<span class="text-sm" style="font-weight:600;color:var(--ink)">Store name</span>' +
            '<span class="muted" id="sd-name-cnt" style="font-size:12px">' + (sd.name || '').length + '/30</span></div>' +
          '<input class="input" style="width:100%" maxlength="30" placeholder="Please enter" value="' + esc(sd.name) + '"' +
            ' oninput="var e=document.getElementById(\'sd-name-cnt\');if(e)e.textContent=this.value.length+\'/30\'">' +
        '</div>' +
        detailRow('Store url', sd.url) +
        detailRow('Default currency', sd.currency) +
        detailRow('Default time zone', sd.timezone) +
      '</div>'
    );

    const storeCard =
      '<div class="panel card-pad mb-4">' + sectionTitle('Store information') +
        '<div class="mt-4 flex flex-col gap-4">' +
          storeDetailsBlock +
          uploadCard(b.store.logo, 'Store logo', 'This logo is displayed on the store.', 'Display Position of Store logo') +
          uploadCard(b.store.ico, 'Store ico', 'The icon displayed in the browser window.', 'Display Position of Store ico') +
          uploadCard(b.store.noData, 'No data icon', 'This logo is displayed on the store.', 'Display Position of No data icon') +
          block(
            '<div class="flex items-center justify-between mb-1">' +
              '<div><div class="text-sm" style="font-weight:600;color:var(--ink)">Store Font</div>' +
              '<div class="muted" style="font-size:12.5px">Add your preferred fonts to control store typography.</div></div>' +
              '<button class="btn btn-gray" data-act="add-font">Add font</button>' +
            '</div>' +
            '<div class="flex flex-wrap gap-1 mt-3">' + (fontTags || '<span class="muted" style="font-size:12.5px">No fonts added</span>') + '</div>'
          ) +
        '</div>' +
      '</div>';

    const prodRow = (p, name) => block(
      '<div class="flex items-center gap-3 mb-1"><span class="text-sm" style="font-weight:600;color:var(--ink)">' + esc(name) + '</span>' + toggle(p.on, name) + '</div>' +
      '<div class="muted" style="font-size:12.5px">' + esc(p.desc) + '</div>'
    );
    const productCard =
      '<div class="panel card-pad mb-4">' + sectionTitle('Product information') +
        '<div class="mt-4 flex flex-col gap-4">' +
          prodRow(b.product.reviews, 'Product Reviews') +
          prodRow(b.product.original, 'Original Price') +
        '</div>' +
      '</div>';

    const orderCard =
      '<div class="panel card-pad mb-4">' + sectionTitle('Order information') +
        '<div class="mt-4 flex flex-col gap-4">' +
          block(
            '<div class="text-sm" style="font-weight:600;color:var(--ink);margin-bottom:2px">Order ID prefix</div>' +
            '<div class="muted" style="font-size:12.5px;margin-bottom:8px">Order ID starts from 1001 by default. You may add a prefix to create custom IDs. e.g. "EN1001"</div>' +
            '<input class="input" id="ord-prefix" maxlength="10" placeholder="Please enter" value="' + esc(b.order.prefix) + '" style="width:300px" />' +
            '<div class="muted" style="font-size:12.5px;margin-top:6px">Order ID will be displayed as <span class="subtle" id="ord-prefix-eg">' + esc(b.order.prefix) + '1001, ' + esc(b.order.prefix) + '1002, ' + esc(b.order.prefix) + '1003...</span></div>'
          ) +
          block(
            '<div class="flex items-center gap-3 mb-1"><span class="text-sm" style="font-weight:600;color:var(--ink)">Order Auto-Cancel Time</span>' +
              '<div class="set-addon"><input class="input" type="number" value="' + b.order.autoCancelMinutes + '" min="1" max="1440" style="width:140px;border-top-right-radius:0;border-bottom-right-radius:0" /><span class="set-addon-suffix">Minutes</span></div></div>' +
            '<div class="muted" style="font-size:12.5px">Duration for To pay orders after Place order.</div>'
          ) +
          block(
            '<div class="flex items-center gap-3 mb-1"><span class="text-sm" style="font-weight:600;color:var(--ink)">Order Auto-Receive Time</span>' +
              '<div class="set-addon"><input class="input" type="number" value="' + b.order.autoReceiveDays + '" min="1" max="100" style="width:140px;border-top-right-radius:0;border-bottom-right-radius:0" /><span class="set-addon-suffix">Days</span></div></div>' +
            '<div class="muted" style="font-size:12.5px">Orders are auto-Receive after a set number of days from shipping (e.g., 10 days).</div>'
          ) +
        '</div>' +
      '</div>';

    const socialRow = (s) =>
      '<div class="flex items-center justify-between" style="padding:12px 0">' +
        '<div class="flex items-center gap-3">' + I.globe +
          '<span class="text-sm" style="font-weight:600;color:var(--ink)">' + esc(s.name) + '</span>' + linkedPill(s.linked) +
        '</div>' +
        '<button class="btn btn-gray" data-social="' + s.key + '">' + (s.linked ? 'Edit' : 'Link') + '</button>' +
      '</div>';
    const socialCard =
      '<div class="panel card-pad mb-4">' + sectionTitle('Login through social media', 'After connecting, customers can log in to the online store through their social media accounts.') +
        '<div class="mt-2">' + block(b.social.map(socialRow).join('')) + '</div>' +
      '</div>';

    paint(
      pageHead('Basic settings') +
      storeCard + productCard + orderCard + socialCard +
      '<div class="flex justify-end">' + updateBtn + '</div>',
      true
    );

    // wiring
    root.querySelectorAll('[data-act="save"]').forEach((b2) => b2.onclick = () => toast('Settings updated successfully'));
    root.querySelectorAll('[data-preview]').forEach((b2) => b2.onclick = () => openPreviewModal(b2.getAttribute('data-preview')));
    const addFont = root.querySelector('[data-act="add-font"]'); if (addFont) addFont.onclick = () => openAddFontModal();
    root.querySelectorAll('[data-font]').forEach((x) => x.onclick = () => toast('Removed font ' + x.getAttribute('data-font')));
    root.querySelectorAll('[data-social]').forEach((b2) => b2.onclick = () => openLoginModal(b2.getAttribute('data-social')));
    const pfx = root.querySelector('#ord-prefix');
    if (pfx) pfx.oninput = () => { const v = pfx.value || ''; const eg = root.querySelector('#ord-prefix-eg'); if (eg) eg.textContent = v + '1001, ' + v + '1002, ' + v + '1003...'; };
  }

  // Standalone BestCheckout only exposes the Shopify-store settings that affect
  // checkout. Storefront theme, social login and catalogue-administration
  // controls remain in the underlying BestShopio record and are not merchant
  // actions in this product.
  function renderShopifyConnectionSetup() {
    const body =
      '<style>' +
        '.bc-connect-page{max-width:640px}.bc-connect-card{padding:24px}.bc-connect-card h2{margin:0;color:var(--ink);font-size:18px;line-height:1.35}.bc-connect-card>p{max-width:560px;margin:7px 0 22px;color:var(--ink-muted);font-size:13px;line-height:1.55}.bc-connect-field{margin-top:16px}.bc-connect-field>label{display:block;margin-bottom:6px;color:var(--ink);font-size:12.5px;font-weight:650}.bc-connect-field input{box-sizing:border-box;width:100%;height:40px;border:1px solid var(--ctl);border-radius:8px;background:#fff;color:var(--ink);font:inherit;font-size:13px;padding:0 11px;outline:0}.bc-connect-field input:focus{border-color:var(--brand);box-shadow:0 0 0 2px rgb(0 102 230 / 8%)}.bc-connect-field.is-invalid input{border-color:var(--err)}.bc-connect-field small{display:block;margin-top:5px;color:var(--ink-muted);font-size:11.5px;line-height:1.45}.bc-connect-field .bc-connect-error{display:none;color:var(--err)}.bc-connect-field.is-invalid .bc-connect-error{display:block}.bc-connect-domain{display:flex;align-items:center;height:40px;border:1px solid var(--ctl);border-radius:8px;background:#fff}.bc-connect-domain:focus-within{border-color:var(--brand);box-shadow:0 0 0 2px rgb(0 102 230 / 8%)}.bc-connect-field.is-invalid .bc-connect-domain{border-color:var(--err)}.bc-connect-domain input{height:38px;border:0!important;box-shadow:none!important;flex:1}.bc-connect-domain span{padding:0 11px;color:var(--ink-muted);font-size:12px;font-weight:600}.bc-connect-secret{position:relative}.bc-connect-secret input{padding-right:62px}.bc-connect-secret button{position:absolute;top:4px;right:5px;height:32px;border:0;border-radius:6px;background:transparent;color:var(--brand);padding:0 8px;font:inherit;font-size:12px;font-weight:650;cursor:pointer}.bc-connect-secret button:hover{background:#f0f5ff}.bc-connect-confirm{display:flex;gap:8px;align-items:flex-start;margin-top:20px;color:var(--ink-body);font-size:12px;line-height:1.5}.bc-connect-confirm input{width:16px;height:16px;margin:1px 0 0;accent-color:var(--brand);flex:none}.bc-connect-confirm.is-invalid{color:var(--err)}.bc-connect-confirm .bc-connect-error{display:none;margin-top:3px;color:var(--err)}.bc-connect-confirm.is-invalid .bc-connect-error{display:block}.bc-connect-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:24px;padding-top:16px;border-top:1px solid var(--hair)}@media(max-width:640px){.bc-connect-card{padding:18px}.bc-connect-actions .btn{flex:1}}' +
      '</style>' +
      '<div class="bc-connect-page">' +
        pageHead('Shopify connection', 'Connect a Shopify store from your BestCheckout workspace.') +
        '<section class="panel bc-connect-card"><h2>Connect your Shopify store</h2><p>Enter the permanent Shopify address. BestCheckout prepares a Custom App and emails an install link, usually within about 1 day. You do not paste Client ID or Secret.</p>' +
          '<form data-shopify-connect-form novalidate>' +
            '<div class="bc-connect-field" data-connect-field="store"><label for="bc-connect-store">Shopify store address</label><div class="bc-connect-domain"><input id="bc-connect-store" autocomplete="off" placeholder="your-store"><span>.myshopify.com</span></div><small>Enter your permanent myshopify.com store address, not your storefront domain.</small><small class="bc-connect-error">Enter your Shopify store name.</small></div>' +
            '<div class="bc-connect-actions"><button type="button" class="btn btn-default" data-connect-cancel>Cancel</button><button type="submit" class="btn btn-primary">Submit store</button></div>' +
          '</form>' +
        '</section>' +
      '</div>';
    paint(body, false);
    const form = root.querySelector('[data-shopify-connect-form]');
    const cancel = root.querySelector('[data-connect-cancel]');
    if (cancel) cancel.onclick = () => { setShopifyConnectionSetupRoute(false); renderShopifyStore(); };
    if (form) form.onsubmit = (event) => {
      event.preventDefault();
      const store = root.querySelector('#bc-connect-store');
      const handle = String(store.value || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\.myshopify\.com$/i, '').replace(/[^a-z0-9-]/g, '');
      const field = root.querySelector('[data-connect-field="store"]');
      if (field) field.classList.toggle('is-invalid', !handle);
      if (!handle) return;
      window.location.assign('../?entry=connect-new-shopify-store&rev=20261121-acctback3#/connect-shopify?from=admin&home=' + encodeURIComponent((window.SITE && window.SITE.store) || '') + '&status=pending&shop=' + encodeURIComponent(handle));
    };
  }

  function renderShopifyStore() {
    const connectionState = window.BESTCHECKOUT_SHOPIFY_CONNECTION || 'connected';
    if (connectionState === 'unlinked') {
      if (!shopifyConnectionSetupOpen) setShopifyConnectionSetupRoute(true);
      renderShopifyConnectionSetup();
      return;
    }
    if (connectionState === 'pending' || connectionState === 'install' || connectionState === 'failed') {
      const store = currentShopifyStore();
      const copy = connectionState === 'failed'
        ? { title: 'Connection failed', body: 'Check the myshopify.com address and who opened the install link, then submit the store again.', pill: 'Failed', tone: 'pill-orange', action: 'Try again', href: '../?entry=connect-new-shopify-store&rev=20261121-acctback3#/connect-shopify?from=admin&home=' + encodeURIComponent((window.SITE && window.SITE.store) || '') + '&status=failed' }
        : connectionState === 'install'
          ? { title: 'Ready to install', body: 'Install from BestCheckout or from the email we sent. Selecting Install does not finish the connection by itself.', pill: 'Ready to install', tone: 'pill-orange', action: 'Open install', href: '../?entry=connect-new-shopify-store&rev=20261121-acctback3#/connect-shopify?from=admin&home=' + encodeURIComponent((window.SITE && window.SITE.store) || '') + '&status=install&shop=' + encodeURIComponent(String(store.url || '').replace(/\.myshopify\.com$/i, '')) }
          : { title: 'Preparing your install link', body: 'BestCheckout is creating a Custom App for this store. This usually takes about 1 day. You do not need to paste credentials.', pill: 'Preparing install link', tone: 'pill-orange', action: 'View connection status', href: '../?entry=connect-new-shopify-store&rev=20261121-acctback3#/connect-shopify?from=admin&home=' + encodeURIComponent((window.SITE && window.SITE.store) || '') + '&status=pending&shop=' + encodeURIComponent(String(store.url || '').replace(/\.myshopify\.com$/i, '')) };
      paint(
        pageHead('Shopify connection', 'BestCheckout connects this store through an install link, not Client ID and Secret.') +
        '<section class="panel card-pad mb-4"><div class="flex items-start justify-between" style="gap:12px"><div><div class="bc-store-name">' + esc(copy.title) + '</div><div class="bc-store-domain">' + esc(store.url) + '</div><p class="muted" style="margin:10px 0 0;font-size:13px;line-height:1.55">' + esc(copy.body) + '</p></div><span class="pill ' + copy.tone + '"><span class="dot"></span>' + esc(copy.pill) + '</span></div><div class="mt-4"><a class="btn btn-primary" href="' + copy.href + '">' + esc(copy.action) + '</a></div></section>',
        false
      );
      return;
    }
    const store = currentShopifyStore();
    const grantedIds = shopifyGrantedScopeIds(store);
    const missingScopes = SHOPIFY_REQUIRED_SCOPES.filter((scope) => grantedIds.indexOf(scope) === -1);
    const permissionsHealthy = missingScopes.length === 0;
    const grantedCount = SHOPIFY_REQUIRED_SCOPES.length - missingScopes.length;
    const syncRow = (name, count, detail) =>
      '<div class="bc-store-row"><div><strong>' + esc(name) + '</strong><span>' + esc(detail) + '</span></div><div class="bc-store-row-end"><b>' + esc(count) + '</b></div></div>';
    const status = '<span class="pill pill-green"><span class="dot"></span>Connected</span>';
    const permissionStatus = permissionsHealthy
      ? '<span class="pill pill-green bc-scope-status"><span class="dot"></span>Healthy</span>'
      : '<span class="pill pill-orange bc-scope-status"><span class="dot"></span>Insufficient permissions</span>';
    const missingList = missingScopes.join(',');
    const grantedList = grantedIds.join(',');
    const scopeChip = (scope, kind) => '<code class="bc-scope-chip' + (kind ? ' is-' + kind : '') + '">' + esc(scope) + '</code>';
    const missingChips = missingScopes.map((scope) => scopeChip(scope, 'miss')).join('');
    const grantedChips = grantedIds.map((scope) => scopeChip(scope, 'ok')).join('');
    const grantedPanel = '<div class="bc-scope-panel is-ok"><div class="bc-scope-panel-head"><small>Granted scopes<span class="bc-scope-count">' + grantedIds.length + '</span></small><button type="button" data-act="copy-granted-scopes">Copy</button></div><div class="bc-scope-chips">' + grantedChips + '</div></div>';
    const missingPanel = '<div class="bc-scope-panel is-miss"><div class="bc-scope-panel-head"><small>Missing scopes<span class="bc-scope-count">' + missingScopes.length + '</span></small><button type="button" data-act="copy-missing-scopes">Copy</button></div><div class="bc-scope-chips">' + missingChips + '</div></div>';
    const body =
      '<style>' +
        '.bc-store-kicker{font-size:11px;font-weight:700;letter-spacing:.04em;color:var(--ink-muted);text-transform:uppercase;margin-bottom:10px}.bc-store-name{font-size:17px;font-weight:700;color:var(--ink);margin-bottom:4px}.bc-store-domain{font-size:13px;color:var(--ink-muted)}.bc-store-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:18px;padding-top:16px;border-top:1px solid var(--hair)}.bc-store-fact small{display:block;color:var(--ink-muted);font-size:11px;margin-bottom:4px}.bc-store-fact strong{display:block;color:var(--ink-body);font-size:13px;font-weight:600;line-height:1.4}.bc-credentials{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:16px}.bc-credential small{display:block;margin-bottom:6px;color:var(--ink-muted);font-size:11px;font-weight:600}.bc-credential-control{display:flex;align-items:center;min-width:0;height:38px;border:1px solid var(--ctl);border-radius:8px;background:#fff}.bc-credential-control code{min-width:0;flex:1;overflow:hidden;padding-left:11px;color:var(--ink-body);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;letter-spacing:.035em;text-overflow:ellipsis;white-space:nowrap}.bc-credential-toggle{display:grid;place-items:center;width:36px;height:36px;flex:none;border:0;border-radius:7px;background:transparent;color:var(--ink-muted);cursor:pointer}.bc-credential-toggle:hover{background:#f1f5fa;color:var(--brand)}.bc-credential-toggle:focus-visible{outline:2px solid var(--brand);outline-offset:1px}.bc-scope-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.bc-scope-title{display:flex;align-items:center;gap:6px}.bc-scope-title .card-title{margin:0}.bc-scope-docs{display:inline-grid;place-items:center;width:18px;height:18px;border:1px solid var(--ctl);border-radius:50%;color:var(--ink-muted);font-size:12px;font-weight:700;line-height:1;text-decoration:none}.bc-scope-docs:hover{border-color:var(--brand);color:var(--brand)}.bc-scope-status{margin-top:2px;white-space:nowrap}.bc-scope-compare{display:grid;grid-template-columns:1fr;gap:10px;margin-top:12px}.bc-scope-panel{min-width:0;padding:12px 14px;border:1px solid var(--hair);border-radius:10px;background:#fafbfd}.bc-scope-panel.is-miss{border-color:#f3d2a4;background:#fffdf8}.bc-scope-panel.is-ok{border-color:#ccebd8;background:#f6fbf8}.bc-scope-panel-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}.bc-scope-panel-head small{display:flex;align-items:center;gap:8px;margin:0;font-size:12px;font-weight:650}.bc-scope-panel.is-miss .bc-scope-panel-head small{color:#9a4b00}.bc-scope-panel.is-ok .bc-scope-panel-head small{color:#14834c}.bc-scope-panel-head button{border:0;background:none;color:var(--brand);padding:0;font:inherit;font-size:12.5px;font-weight:650;cursor:pointer}.bc-scope-count{display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:999px;border:1px solid currentColor;background:#fff;font-size:11px;font-weight:650;line-height:1}.bc-scope-chips{display:flex;flex-wrap:wrap;gap:8px}.bc-scope-chip{display:inline-flex;align-items:center;height:26px;padding:0 9px;border:1px solid #d7deea;border-radius:6px;background:#fff;color:#3b4a63;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1;white-space:nowrap}.bc-scope-chip.is-miss{border-color:#f0c48a;background:#fff6ea;color:#9a4b00}.bc-scope-chip.is-ok{border-color:#b7e4c7;background:#eef9f2;color:#14834c}.bc-scope-alert{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:12px;padding:11px 12px;border:1px solid #f3d2a4;border-radius:10px;background:#fff8ee;color:#7a4b09;font-size:12.5px;line-height:1.5}.bc-scope-alert>div{display:flex;align-items:flex-start;gap:8px;min-width:0}.bc-scope-alert svg{flex:none;margin-top:1px}.bc-scope-alert .btn{display:inline-flex;align-items:center;gap:6px;flex:none}.bc-sync-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.bc-sync-status{margin-top:2px;white-space:nowrap}.bc-store-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:14px 0;border-top:1px solid var(--hair)}.bc-store-row:first-child{border-top:0;padding-top:0}.bc-store-row strong{display:block;font-size:13.5px;color:var(--ink)}.bc-store-row span,.bc-store-row small{display:block;font-size:12px;color:var(--ink-muted);margin-top:3px;line-height:1.45}.bc-store-row-end{display:flex;align-items:center;gap:10px;white-space:nowrap}.bc-store-row-end>b{font-size:13px;color:var(--ink)}.bc-writeback{display:flex;align-items:flex-start;gap:11px;padding:14px 16px}.bc-writeback-ico{width:28px;height:28px;display:grid;place-items:center;flex:none;border-radius:50%;background:#e8f8ef;color:#14834c}.bc-writeback strong{display:block;font-size:13.5px;color:var(--ink);margin-bottom:4px}.bc-writeback p{margin:0;color:var(--ink-muted);font-size:12.5px;line-height:1.55}.bc-writeback-links{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:10px}.bc-writeback-links .lnk{display:inline-flex;align-items:center;height:20px;margin:0;padding:0;border:0;background:none;color:var(--brand);font:inherit;font-size:12.5px;font-weight:500;line-height:1;cursor:pointer}.bc-connection-option{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:13px 0;border-top:1px solid var(--hair)}.bc-connection-option:first-child{padding-top:0;border-top:0}.bc-connection-option strong{display:block;font-size:13px;color:var(--ink)}.bc-connection-option span{display:block;font-size:12px;color:var(--ink-muted);line-height:1.5;margin-top:3px}@media(max-width:760px){.bc-store-facts,.bc-credentials,.bc-scope-compare{grid-template-columns:1fr;gap:10px}.bc-scope-heading,.bc-sync-heading,.bc-scope-alert{align-items:flex-start;flex-direction:column}.bc-scope-alert .btn{width:100%;justify-content:center}.bc-store-row,.bc-connection-option{align-items:flex-start;flex-direction:column}.bc-store-row-end{flex-direction:row;align-items:center}}' +
      '</style><style>.bc-sync-panel{overflow:hidden;padding:0!important}.bc-sync-heading{position:relative;align-items:center;padding:16px 18px;background:linear-gradient(120deg,#f2f7ff 0%,#fbfdff 72%);border-bottom:1px solid #d7e4f1;box-shadow:inset 3px 0 0 #4f83d8}.bc-sync-heading .card-title{color:#263b55;font-size:14px;font-weight:750}.bc-sync-heading .muted{color:#657a94!important;line-height:1.45}.bc-sync-content{padding:0 18px 16px;background:#fff}.bc-sync-content .bc-store-row:first-child{padding-top:14px}.bc-sync-actions{display:flex;justify-content:flex-start;padding-top:13px;border-top:1px solid var(--hair)}@media(max-width:760px){.bc-sync-heading{padding:14px 16px}.bc-sync-content{padding:0 16px 14px}}</style>' +
      pageHead('Shopify connection', 'Review the Shopify store and syncs that power your BestCheckout purchase experience.') +
      '<section class="panel card-pad mb-4"><div class="bc-store-kicker">Connected Shopify store</div><div class="flex items-start justify-between" style="gap:12px"><div><div class="bc-store-name">' + esc(store.name) + '</div><div class="bc-store-domain">' + esc(store.url) + '</div></div>' + status + '</div><div class="bc-store-facts"><div class="bc-store-fact"><small>Shop name</small><strong>' + esc(store.name) + '</strong></div><div class="bc-store-fact"><small>Myshopify domain</small><strong>' + esc(store.url) + '</strong></div><div class="bc-store-fact"><small>Connection status</small><strong>' + (permissionsHealthy ? 'Ready for checkout' : 'Needs re-authorization') + '</strong></div></div></section>' +
      '<section class="panel card-pad mb-4"><div class="bc-scope-heading"><div><div class="bc-scope-title"><div class="card-title">App permissions</div><a class="bc-scope-docs" href="' + SHOPIFY_SCOPES_DOCS + '" target="_blank" rel="noopener" aria-label="Shopify API access scopes" title="Shopify API access scopes">?</a></div><div class="muted" style="font-size:12.5px;margin-top:2px">' + esc(grantedCount + ' of ' + SHOPIFY_REQUIRED_SCOPES.length + ' required permissions granted') + '</div></div>' + permissionStatus + '</div><div class="bc-scope-compare">' + grantedPanel + (permissionsHealthy ? '' : missingPanel) + '</div>' + (permissionsHealthy
        ? '<p class="muted" style="margin:12px 0 0;font-size:12.5px;line-height:1.55">All required permissions are granted. Downstream checkout, sync, and order write-back can run.</p>'
        : '<div class="bc-scope-alert"><div>' + I.alert + '<span>Some required permissions are missing. Request a new install link so the store owner can confirm the updated access.</span></div><button type="button" class="btn btn-primary" data-act="reauth-shopify"><span>Request new install link</span></button></div>') + '</section>' +
      '<section class="panel mb-4 bc-sync-panel"><div class="bc-sync-heading"><div>' + sectionTitle('Shopify → BestCheckout data sync', 'BestCheckout reads Shopify as the source of truth for checkout. Data flows one way into BestCheckout.') + '</div><span class="pill pill-green bc-sync-status"><span class="dot"></span><span data-sync-summary>All data synced · 5 min ago</span></span></div>' +
        '<div class="bc-sync-content"><div class="bc-sync-rows">' +
          syncRow('Products, variants & inventory', '1,310 products', 'Product selection, SKU, price, and inventory checks') +
          syncRow('Collections', '48 collections', 'Collection selectors, collection rules, and product filters') +
          syncRow('Customers & order history', '215 customers', 'Customer eligibility, tags, and returning-customer rules') +
          syncRow('Discounts & discount codes', '23 active', 'Automatic discounts, discount codes, and offer eligibility') +
          syncRow('Shipping zones, rates & delivery profiles', '9 profiles', 'Accurate shipping calculation after the buyer enters an address') +
          syncRow('Store settings', 'USD · en-US', 'Store currency, timezone, and brand defaults') +
        '</div><div class="bc-sync-actions"><button class="btn btn-default" data-act="sync">Sync now</button></div></div>' +
      '</section>' +
      '<section class="panel card-pad mb-4">' + sectionTitle('Order write-back to Shopify', 'BestCheckout creates the order, then Shopify remains the fulfillment workspace.') +
        '<div class="mt-4"><div class="b-c bc-writeback"><span class="bc-writeback-ico">' + I.check + '</span><div><strong>Paid BestCheckout orders are automatically created in Shopify</strong><p>After payment, your existing Shopify fulfillment workflow continues as usual. There is no setting to save on this page.</p><div class="bc-writeback-links"><a class="lnk" href="#/orders">View orders</a></div></div></div></div>' +
      '</section>';

    // The shared Settings frame keeps this operational overview readable while
    // allowing its cards and data rows to use the full settings content width.
    paint(body, false);
    const sync = root.querySelector('[data-act="sync"]');
    if (sync) sync.onclick = () => {
      sync.disabled = true; sync.textContent = 'Syncing…';
      root.querySelectorAll('[data-sync-summary]').forEach((el) => { el.textContent = 'Syncing data…'; });
      setTimeout(() => {
        if (!root || !root.contains(sync)) return;
        sync.disabled = false; sync.textContent = 'Sync now';
        root.querySelectorAll('[data-sync-summary]').forEach((el) => { el.textContent = 'All data synced · just now'; });
        toast('Shopify data sync completed');
      }, 650);
    };
    const copyMissing = root.querySelector('[data-act="copy-missing-scopes"]');
    if (copyMissing) copyMissing.onclick = () => {
      try { navigator.clipboard.writeText(missingList); } catch (e) {}
      toast('Missing scopes copied');
    };
    const copyGranted = root.querySelector('[data-act="copy-granted-scopes"]');
    if (copyGranted) copyGranted.onclick = () => {
      try { navigator.clipboard.writeText(grantedList); } catch (e) {}
      toast('Granted scopes copied');
    };
    const reauth = root.querySelector('[data-act="reauth-shopify"]');
    if (reauth) reauth.onclick = () => {
      const handle = String(store.url || '').replace(/\.myshopify\.com$/i, '');
      window.location.assign('../?entry=connect-new-shopify-store&rev=20261121-acctback3#/connect-shopify?from=admin&home=' + encodeURIComponent((window.SITE && window.SITE.store) || '') + '&status=pending&shop=' + encodeURIComponent(handle));
    };
  }

  const SUB_CATALOG = {
    'Daily Multivitamin (60 ct)': 38,
    'Neurix Focus & Energy Gum': 34.99,
    'Signature Blend Coffee 500g': 30,
    'Vitamin C Serum Refill 30ml': 52,
    'Limited Winter Candle': 28,
    'Focus Gum — Multipack': 49.98,
    'Collagen Peptides 30-Day': 44,
    'Magnesium Sleep Gummies': 26,
    'Protein Powder 2lb': 48,
    'Daily Immune Support Complex with Elderberry (90 ct)': 36,
  };
  const SUB_IMGS = [
    'https://silixwear.com/cdn/shop/files/Dark-GRAY.jpg?v=1776154216&width=160',
    'https://silixwear.com/cdn/shop/files/01_cf6e37ef-a0ab-4c82-ac61-c30d06d3111e.jpg?width=160',
    'https://silixwear.com/cdn/shop/files/01_50091071-d25f-4060-9fce-acd28e12ce10.jpg?width=160',
    'https://silixwear.com/cdn/shop/files/7_3bd5ccd0-0637-4559-b7be-1cd8196b15d4.jpg?width=160',
  ];
  const SUB_KW_FIELDS = [
    { value: 'name', label: 'Subscription name', placeholder: 'Search subscription name' },
    { value: 'product_title', label: 'Product title', placeholder: 'Search product title' },
    { value: 'product_id', label: 'Shopify product ID', placeholder: 'Search Shopify product ID' },
    { value: 'id', label: 'Subscription ID', placeholder: 'Search subscription ID' },
  ];
  let SUB_LST = { kw: '', kwApplied: '', kwType: 'name', origin: '', visibility: '', status: '', page: 1, size: 20 };
  let SUB_EDIT = null;
  let SUB_EDIT_KEY = null;
  let SUB_EDIT_ORIGIN = null;
  let SUB_EDIT_BACKUP = null;
  let SUB_ERRORS = {};
  let SUB_PREVIEW_MODE = 'sub';
  const SUB_STYLES =
    '.bn-sw{position:relative;display:inline-block;width:34px;height:18px;border-radius:9999px;background:var(--ctl);cursor:pointer;transition:background .15s;flex:none}' +
    '.bn-sw::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:transform .15s;box-shadow:0 1px 2px rgba(0,0,0,.2)}' +
    '.bn-sw.on{background:var(--brand)}.bn-sw.on::after{transform:translateX(16px)}' +
    '.bn-sw.is-disabled{opacity:.55;cursor:default}' +
    '.bn-ribbon{position:absolute;top:-8px;right:12px;z-index:2;background:var(--ribbon,#8a5a2b);color:#fff;font-size:10px;font-weight:700;line-height:1.2;letter-spacing:.02em;padding:4px 10px;border-radius:999px;white-space:nowrap;pointer-events:none}' +
    '.bn-act{display:inline-grid;place-items:center;width:30px;height:30px;border:0;border-radius:7px;background:transparent;color:var(--ink-muted);cursor:pointer}' +
    '.bn-act:hover{background:var(--panel);color:var(--ink)}' +
    '.bn-pdp-link{flex:none;display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:500;color:var(--brand);text-decoration:none;white-space:nowrap}' +
    '.bn-pdp-link:hover{text-decoration:underline}' +
    '.sub-editor{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:24px;align-items:start;max-width:1220px;margin:0 auto}' +
    '.pl-discbox.has-error{border-color:var(--err)!important}' +
    '.pl-bill{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}' +
    '.pl-bill>div{min-width:0}' +
    '.pl-disc-row{display:flex;gap:8px;align-items:stretch;min-width:0;width:100%}' +
    '.pl-dttog{display:inline-flex;border:1px solid var(--ctl);border-radius:8px;overflow:hidden;flex:none}' +
    '.pl-dtbtn{height:36px;padding:0 10px;font-size:12.5px;border:none;cursor:pointer;white-space:nowrap}' +
    '.pl-discbox{display:inline-flex;align-items:stretch;border:1px solid var(--ctl);border-radius:8px;overflow:hidden;height:36px;flex:1;min-width:0}' +
    '.pl-disc-affix{display:grid;place-items:center;width:36px;flex:none;background:var(--panel)}' +
    '.pl-disc-affix.is-pre{border-right:1px solid var(--ctl)}' +
    '.pl-disc-affix.is-suf{border-left:1px solid var(--ctl)}' +
    '.pl-disc-affix.is-off{visibility:hidden}' +
    '.bc-sticky-rail{position:sticky;top:16px;align-self:flex-start;max-height:calc(100vh - 32px);overflow-y:auto}' +
    '.sub-preview-card{position:sticky;top:16px}' +
    '.sub-ck{background:#f5f5f5;border:1px solid var(--hair);border-radius:12px;padding:16px 14px}' +
    '.sub-ck-row{display:flex;align-items:flex-start;gap:10px}' +
    '.sub-ck-img{width:40px;height:40px;border-radius:8px;overflow:hidden;background:#e9ecf2;flex:none}' +
    '.sub-ck-img img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.sub-ck-title{font-size:13.5px;font-weight:600;color:var(--ink);line-height:1.35}' +
    '.sub-ck-pr{margin-left:auto;flex:none;white-space:nowrap;font-size:13.5px;font-weight:650}' +
    '.sub-ck-pr s{font-size:12px;color:var(--ink-muted);font-weight:500;margin-right:6px}' +
    '.sub-ck-deal{display:flex;align-items:center;justify-content:flex-end;gap:5px;margin-top:4px;font-size:12px;color:var(--ink-muted)}' +
    '.sub-err{color:var(--err);font-size:12px;margin-top:5px}' +
    '.bn-num input::-webkit-outer-spin-button,.bn-num input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}' +
    '.bn-num input[type=number]{-moz-appearance:textfield}' +
    '.sub-tbl{width:100%;table-layout:fixed}' +
    '.sub-tbl th,.sub-tbl td{padding:12px 16px}' +
    '.sub-tbl th:last-child,.sub-tbl td:last-child{width:72px;padding-right:16px;text-align:center}' +
    '.sub-tbl td{white-space:nowrap}' +
    '.sub-tbl .sub-clip{overflow:hidden;text-overflow:ellipsis}' +
    '.sub-tbl .sub-prod{white-space:normal}' +
    '.sub-tbl .sub-bun{display:flex;align-items:center;gap:6px;margin-top:3px;min-width:0}' +
    '.sub-src-tag{display:inline-block;font-size:10px;margin-top:0}' +
    '.sub-tbl .sub-vis{white-space:normal}' +
    '.sub-tbl .sub-offer{white-space:normal;line-height:1.55}' +
    '.sub-tbl .sub-offer>div{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.sub-vis-pills{display:flex;flex-direction:column;align-items:flex-start;gap:5px}' +
    '.sub-vis-pill{font-size:12px;padding:4px 10px;white-space:nowrap}' +
    '.sub-ct-tbl{width:100%;min-width:1020px;table-layout:fixed}' +
    '.sub-ct-tbl th,.sub-ct-tbl td{padding:12px 14px}' +
    '.sub-ct-tbl th:last-child,.sub-ct-tbl td:last-child{padding-right:16px;text-align:center}' +
    '.sub-ct-tbl td{white-space:nowrap}' +
    '.sub-ct-tbl .num{padding-left:12px;padding-right:20px}' +
    '.sub-ct-tbl th.num,.sub-ct-tbl td.num{width:112px}' +
    '.sub-ct-tbl th.sub-ct-next,.sub-ct-tbl td.sub-ct-next{width:132px}' +
    '.sub-ct-tbl .sub-clip{overflow:hidden;text-overflow:ellipsis}' +
    '@media(max-width:980px){.sub-editor{grid-template-columns:1fr}.sub-preview-card{position:static}.bc-sticky-rail{position:static;max-height:none;overflow:visible}}';

  function isLocalPlan(p) { return !!(p && p.origin === 'bestcheckout'); }
  function activeBundleFor(productName, productId) {
    const list = ((window.DATA_BUNDLES || {}).bundles || []);
    const name = String(productName || '').trim().toLowerCase();
    const id = String(productId || '').replace(/\D/g, '');
    return list.find((b) => {
      if ((b.status || '') !== 'active') return false;
      const bn = String(b.parentProduct || '').trim().toLowerCase();
      const bid = String(b.parentProductId || '').replace(/\D/g, '');
      if (id && bid && bid === id) return true;
      if (name && bn && (name === bn || name.indexOf(bn) === 0 || bn.indexOf(name) === 0)) return true;
      return false;
    }) || null;
  }
  function showsOnProductPage(p) {
    if (!p || (p.status || 'active') !== 'active') return false;
    const bun = activeBundleFor(p.product, p.productId);
    if (!bun) return false;
    if (p.bundleId && String(p.bundleId) !== String(bun.id)) return false;
    return true;
  }
  function planKey(p) { return (p && (p.key || p.id)) || ''; }
  function planByKey(key) {
    const k = decodeURIComponent(String(key || ''));
    return (subscriptionState().sellingPlans || []).find((p) => String(p.key) === k || String(p.id) === k) || null;
  }
  function planSurface(p) {
    return activeBundleFor(p && p.product, p && p.productId) ? 'pdp' : 'checkout';
  }
  function visibilityLabel(p) {
    return planSurface(p) === 'pdp' ? 'Product page + Checkout' : 'Checkout';
  }
  function visibilityPills(p) {
    const checkout = '<span class="pill pill-gray sub-vis-pill">Checkout</span>';
    if (planSurface(p) !== 'pdp') return checkout;
    return '<div class="sub-vis-pills"><span class="pill pill-green sub-vis-pill">Product page</span>' + checkout + '</div>';
  }
  function visibilityNote(p) {
    const bun = activeBundleFor(p && p.product, p && p.productId);
    if (bun && (p && (p.status || 'active') === 'active')) {
      return 'This product has an active Bundle. Shoppers pick One-time or Subscribe & Save on the product page. Price is the current pack × this discount.';
    }
    if (bun) {
      return 'This product has an active Bundle. Activate this plan to show One-time / Subscribe & Save on the product page.';
    }
    if (p && p.forceSubscription) {
      return 'This product has no active Bundle. Checkout uses this plan even if the shopper did not check Subscribe on the product page.';
    }
    return 'This product has no active Bundle, so BestCheckout does not take over the product page. Checkout follows the shopper\'s subscribe checkbox only when this plan is active.';
  }
  function showsForceSubscription(p) {
    return !!(p && String(p.product || '').trim() && !activeBundleFor(p.product, p.productId));
  }
  function showsDeliveryDetails(p) {
    return !p || p.showDeliveryDetails !== false;
  }
  function sourceLabel(p) {
    return isLocalPlan(p) ? 'BestCheckout' : ((p && p.sourceApp) || 'Shopify');
  }
  function catalogPriceOf(p) {
    if (p && p.catalogPrice != null && p.catalogPrice !== '') return Number(p.catalogPrice);
    if (p && p.product && SUB_CATALOG[p.product] != null) return SUB_CATALOG[p.product];
    return null;
  }
  function discountAmount(p) {
    const price = catalogPriceOf(p);
    if (price == null) return 0;
    const d = p && p.discount;
    if (!d) return 0;
    if (d.type === 'fixed') return Number(d.value) || 0;
    return Math.round(price * (Number(d.value) || 0)) / 100;
  }
  function imgAt(url, w) {
    if (!url) return url;
    return /[?&]width=\d+/.test(url)
      ? url.replace(/width=\d+/, 'width=' + w)
      : url + (url.indexOf('?') >= 0 ? '&' : '?') + 'width=' + w;
  }
  function subProductImage(name, explicit) {
    if (explicit) return explicit;
    const s = String(name || '');
    if (!s) return '';
    let h = 0, i = 0;
    for (; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return SUB_IMGS[h % SUB_IMGS.length];
  }
  function subProductThumb(name, px) {
    const size = px || 36;
    const src = subProductImage(name);
    return '<span class="sub-ck-img" style="width:' + size + 'px;height:' + size + 'px">' +
      (src ? '<img src="' + esc(src) + '" alt="" onerror="this.remove()" />' : '') +
      '</span>';
  }
  function nextLocalKey() {
    const nums = (subscriptionState().sellingPlans || [])
      .filter((p) => isLocalPlan(p))
      .map((p) => Number(String(p.key || p.id).replace(/\D/g, '')))
      .filter((n) => !isNaN(n));
    return 'PL-' + String((nums.length ? Math.max.apply(null, nums) : 1000) + 1);
  }
  function subscriptionDisplayId(id) {
    const n = Number(String(id || '').replace(/\D/g, ''));
    return isNaN(n) || !String(id || '').replace(/\D/g, '') ? String(id || '') : String(n);
  }
  function sortByCreatedDesc(rows, idOf) {
    rows.sort((a, b) => {
      const da = String((a && (a.createdAt || a.startedAt)) || '');
      const db = String((b && (b.createdAt || b.startedAt)) || '');
      if (da !== db) return da < db ? 1 : -1;
      if (!idOf) return 0;
      const na = Number(idOf(a));
      const nb = Number(idOf(b));
      if (!isNaN(na) && !isNaN(nb) && na !== nb) return nb - na;
      return 0;
    });
    return rows;
  }
  function subscriptionRouteParts() {
    const parts = String(curRest || '').split('/').filter(Boolean);
    if (parts[0] === 'subscriptions') parts.shift();
    return parts;
  }
  function matchShopifyProductId(value, query) {
    const raw = String(value || '').toLowerCase();
    const q = String(query || '').trim().toLowerCase();
    if (!q || !raw) return false;
    if (raw.indexOf(q) >= 0) return true;
    const digits = q.replace(/\D/g, '');
    const idDigits = raw.replace(/\D/g, '');
    return !!(digits && idDigits && idDigits.indexOf(digits) >= 0);
  }
  function subFieldErr(msg) { return msg ? '<div class="sub-err">' + esc(msg) + '</div>' : ''; }
  function clearSubMarkedError(key, el, box) {
    if (key) delete SUB_ERRORS[key];
    [el, box].forEach((node) => {
      if (!node) return;
      node.classList.remove('has-error');
      if (node.previousElementSibling && node.previousElementSibling.classList.contains('ui-select')) {
        node.previousElementSibling.classList.remove('has-error');
      }
      node.querySelectorAll('.sub-err').forEach((n) => n.remove());
      if (node.parentNode) node.parentNode.querySelectorAll(':scope > .sub-err').forEach((n) => n.remove());
    });
  }
  function syncFilterPlaceholder(input, fields, type) {
    const field = (fields || []).find((o) => o.value === type) || (fields || [])[0];
    if (!input || !field) return;
    input.placeholder = field.placeholder || 'Search';
    if (window.I18N && window.I18N.apply) window.I18N.apply(input);
  }
  function packPriceForPlan(p) {
    const bun = activeBundleFor(p && p.product, p && p.productId);
    if (bun && bun.tiers && bun.tiers.length) {
      const ti = bun.defaultTier != null ? bun.defaultTier : 0;
      const tier = bun.tiers[ti] || bun.tiers[0];
      if (tier && tier.price != null && tier.price !== '') return Number(tier.price);
    }
    return catalogPriceOf(p);
  }
  function subscribePrice(oneTime, p) {
    if (oneTime == null) return null;
    const d = p && p.discount;
    if (!d) return oneTime;
    if (d.type === 'fixed') return Math.max(0, Number(oneTime) - Number(d.value || 0));
    return Math.round(Number(oneTime) * (100 - Number(d.value || 0))) / 100;
  }
  function subMoney(n) {
    if (n == null || n === '' || isNaN(Number(n))) return '—';
    return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function subNumInput(id, value, opts) {
    opts = opts || {};
    return '<span class="bn-num" style="' + (opts.w ? 'width:' + opts.w : 'width:100%') + ';display:inline-flex;align-items:stretch;height:36px;border:1px solid var(--ctl);border-radius:var(--radius);overflow:hidden;background:#fff">' +
      '<input class="input" id="' + id + '" type="number"' + (opts.min != null ? ' min="' + opts.min + '"' : '') + (opts.step ? ' step="' + opts.step + '"' : '') + (opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : '') + ' value="' + (value == null ? '' : esc(value)) + '" style="flex:1;min-width:0;height:100%;border:0;border-radius:0;padding:0 10px" />' +
      '<span style="flex:none;width:20px;display:flex;flex-direction:column;border-left:1px solid var(--ctl)">' +
        '<button type="button" class="bn-nup" tabindex="-1" style="flex:1;border:0;background:#f3f4f8;cursor:pointer;color:var(--ink-muted);font-size:7px;line-height:0">&#9650;</button>' +
        '<button type="button" class="bn-ndn" tabindex="-1" style="flex:1;border:0;border-top:1px solid var(--ctl);background:#f3f4f8;cursor:pointer;color:var(--ink-muted);font-size:7px;line-height:0">&#9660;</button>' +
      '</span></span>';
  }
  function hexToRgba(hex, a) {
    const h = String(hex || '').replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const n = parseInt(full, 16);
    if (isNaN(n)) return 'rgba(138,90,43,' + a + ')';
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function styleGlyph(key) {
    const dot = (f) => '<span style="width:7px;height:7px;border-radius:50%;border:1.5px solid ' + (f ? 'var(--brand)' : 'var(--ctl)') + ';background:' + (f ? 'var(--brand)' : 'transparent') + ';flex:none"></span>';
    const bar = (w) => '<span style="height:5px;width:' + w + ';background:#d7dbe7;border-radius:2px;flex:none"></span>';
    const row = (f, w) => '<div style="display:flex;align-items:center;gap:4px">' + dot(f) + bar(w) + '</div>';
    if (key === 'buttons') {
      const cell = (on) => '<span style="height:13px;border:1.5px solid ' + (on ? 'var(--brand)' : 'var(--ctl)') + ';border-radius:3px;display:block"></span>';
      return '<div style="display:grid;grid-template-columns:15px 15px;gap:4px">' + cell(false) + cell(true) + cell(false) + cell(false) + '</div>';
    }
    if (key === 'pills') {
      return '<div style="width:46px;height:16px;border-radius:999px;background:#eef0f5;padding:2px;display:flex;align-items:stretch;gap:2px">' +
        '<span style="flex:1;border-radius:999px;background:#fff;box-shadow:0 1px 2px rgba(15,23,42,.12)"></span>' +
        '<span style="flex:1;border-radius:999px"></span></div>';
    }
    if (key === 'bordered') {
      return '<div style="display:flex;flex-direction:column;gap:4px"><span style="border:1px solid var(--ctl);border-radius:4px;padding:3px 5px;display:block">' + row(false, '26px') + '</span><span style="border:1.5px solid var(--brand);border-radius:4px;padding:3px 5px;display:block">' + row(true, '26px') + '</span></div>';
    }
    if (key === 'autoship') {
      return '<div style="display:flex;flex-direction:column;align-items:center;gap:5px;width:46px">' +
        '<span style="font-size:8px;line-height:1;color:#9aa3b2;letter-spacing:-0.02em">One-time</span>' +
        '<span style="height:11px;width:100%;background:var(--brand);border-radius:3px;display:block"></span></div>';
    }
    return '<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start">' + row(false, '32px') + row(true, '26px') + '</div>';
  }
  function bundleTiersForEdit(p) {
    const bun = activeBundleFor(p && p.product, p && p.productId) ||
      ((((window.DATA_BUNDLES || {}).bundles) || []).find((b) => p && p.bundleId && String(b.id) === String(p.bundleId)) || null);
    return (bun && bun.tiers) ? bun.tiers : [];
  }
  function oneTimePriceOf(p) {
    const tiers = bundleTiersForEdit(p);
    if (tiers.length) {
      const ti = Math.max(0, Math.min(Number(p.tierIndex || 0), tiers.length - 1));
      const t = tiers[ti] || tiers[0];
      if (t && t.price != null && t.price !== '') return Number(t.price);
    }
    return packPriceForPlan(p);
  }
  function recurringPriceOf(p) {
    return subscribePrice(oneTimePriceOf(p), p);
  }
  function resolvedTierIndex(p, fallback) {
    const raw = p && p.tierIndex;
    if (raw == null || raw === '') {
      const fb = Number(fallback);
      return isNaN(fb) ? 0 : fb;
    }
    const n = Number(raw);
    return isNaN(n) ? 0 : n;
  }
  function applySelectedTier(p, i) {
    if (!p) return;
    const tiers = bundleTiersForEdit(p);
    const idx = Math.max(0, Math.min(Number(i == null || i === '' ? 0 : i), Math.max(0, tiers.length - 1)));
    p.tierIndex = idx;
    const t = tiers[idx];
    if (!t) return;
    if (t.price != null && t.price !== '') p.catalogPrice = t.price;
    if (!p.interval) p.interval = { every: 1, unit: 'month' };
    p.interval.every = Math.max(1, Number(t.qty) || 1);
  }
  function tierGifts(t) {
    if (!t) return [];
    if (t.gifts && t.gifts.length) return t.gifts;
    return (t.components || []).filter((c) => c && c.role === 'gift' && String(c.product || '').trim());
  }
  function recurringDisplay(p) {
    const rec = recurringPriceOf(p);
    if (rec == null) return '<span class="muted" style="font-weight:400">—</span>';
    const every = Number(p.interval && p.interval.every) || 1;
    const unit = (p.interval && p.interval.unit) || 'month';
    const u = every === 1 ? unit : every + ' ' + unit + 's';
    return subMoney(rec) + '<span class="muted" style="font-weight:400;font-size:12px;margin-left:6px">/ ' + u + '</span>';
  }
  function buyBoxHtml(p) {
    const style = (p && p.widgetStyle) || 'radio';
    const oneTime = oneTimePriceOf(p);
    const rec = subscribePrice(oneTime, p);
    const pct = p && p.discount && p.discount.type === 'percent' ? Number(p.discount.value) || 0 : 0;
    const hasDisc = oneTime != null && rec != null && rec !== oneTime;
    const freqTxt = checkoutCadenceLabel(p && p.interval);
    const mode = SUB_PREVIEW_MODE || 'sub';
    const onOne = mode === 'onetime';
    const onSub = !onOne;
    const radio = (on) => '<span style="width:15px;height:15px;border-radius:50%;border:1.5px solid ' + (on ? 'var(--brand)' : 'var(--ctl)') + ';flex:none;display:inline-grid;place-items:center">' + (on ? '<span style="width:7px;height:7px;border-radius:50%;background:var(--brand)"></span>' : '') + '</span>';
    const save = pct ? '<span class="pill pill-green" style="padding:0 7px">' + pct + '%</span>' : '';
    const onePrice = '<span style="flex:none;white-space:nowrap;font-weight:600">' + subMoney(oneTime) + '</span>';
    const subPrice = '<span style="flex:none;white-space:nowrap">' + (hasDisc ? '<span class="muted" style="text-decoration:line-through">' + subMoney(oneTime) + '</span> ' : '') + '<b>' + subMoney(rec) + '</b></span>';
    const oneRow = (st) => '<label data-buymode="onetime" style="display:flex;align-items:center;gap:8px;cursor:pointer;' + (st || 'padding:6px 0') + '">' + radio(onOne) + '<span style="flex:1">One-time Purchase</span>' + onePrice + '</label>';
    const subRow = (st) => '<label data-buymode="sub" style="display:flex;align-items:center;gap:8px;cursor:pointer;' + (st || 'padding:6px 0') + '">' + radio(onSub) + '<span style="flex:1">Subscribe &amp; Save ' + save + '</span>' + subPrice + '</label>';
    const sel = '<div class="muted" style="margin-top:6px;margin-left:23px;font-size:12.5px">' + esc(freqTxt) + '</div>';
    const head = '<div class="muted" style="font-size:12px;margin-bottom:8px;font-weight:600">Purchase options</div>';
    if (style === 'buttons') {
      const btn = (m, t1, t2, t3, on) => '<div data-buymode="' + m + '" style="border:1.5px solid ' + (on ? 'var(--brand)' : 'var(--ctl)') + ';border-radius:8px;padding:10px;text-align:center;font-size:12px;line-height:1.5;cursor:pointer;display:flex;flex-direction:column;justify-content:center"><div>' + t1 + '</div>' + (t2 ? '<div style="font-weight:600;color:var(--ok)">' + t2 + '</div>' : '') + (t3 ? '<div>' + t3 + '</div>' : '') + '</div>';
      return head + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        btn('onetime', 'One-time<br>' + subMoney(oneTime), '', '', onOne) +
        btn('sub', 'Subscribe', pct ? 'Save ' + pct + '%' : '', (hasDisc ? '<s class="muted">' + subMoney(oneTime) + '</s> ' : '') + subMoney(rec), onSub) +
      '</div>';
    }
    if (style === 'pills') {
      const subLbl = pct ? 'Subscribe &amp; Save ' + pct + '%' : 'Subscribe &amp; Save';
      const pill = (m, label, on) => '<div data-buymode="' + m + '" style="flex:1;min-width:0;text-align:center;padding:10px 8px;border-radius:999px;font-size:12px;font-weight:600;line-height:1.25;cursor:pointer;' +
        (on ? 'background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(15,23,42,.14)' : 'background:transparent;color:#6b7280') + '">' + label + '</div>';
      return '<div style="display:flex;align-items:stretch;gap:2px;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:999px;padding:3px">' +
        pill('onetime', 'One-time purchase', onOne) +
        pill('sub', subLbl, onSub) +
      '</div>';
    }
    if (style === 'bordered') {
      return head + oneRow('border:1px solid ' + (onOne ? 'var(--ink)' : 'var(--hair)') + ';border-radius:8px;padding:11px') +
        '<div style="border:1.5px solid ' + (onSub ? 'var(--ink)' : 'var(--hair)') + ';border-radius:8px;padding:11px;margin-top:8px">' + subRow('') + sel + '</div>';
    }
    if (style === 'autoship') {
      return '<div data-buymode="onetime" style="text-align:center;cursor:pointer;font-size:13px;line-height:1.4;padding:2px 0;color:' + (onOne ? 'var(--ink)' : 'var(--ink-muted)') + '">One-time purchase</div>';
    }
    return head + oneRow() + subRow() + sel;
  }
  function planPreviewHtml(p) {
    const bun = activeBundleFor(p && p.product, p && p.productId);
    const tiers = bundleTiersForEdit(p);
    if (bun && tiers.length) {
      const bc = bun.brandColor || '#8a5a2b';
      const hdr = bun.header || {};
      const sel = Math.max(0, Math.min(resolvedTierIndex(p, bun.defaultTier), tiers.length - 1));
      const head = '<div style="text-align:' + (hdr.align || 'center') + ';font-weight:700;color:' + bc + ';font-size:16px;margin-bottom:14px' + (hdr.line ? ';border-bottom:' + (hdr.thickness || 2) + 'px solid ' + bc + ';padding-bottom:8px' : '') + '">' + esc(hdr.text || 'Bundle') + '</div>';
      const cards = tiers.map((t, i) => {
        const on = i === sel;
        const radio = '<span style="flex:none;width:15px;height:15px;border-radius:50%;border:1.5px solid ' + (on ? bc : 'var(--ctl)') + ';display:inline-grid;place-items:center">' + (on ? '<span style="width:7px;height:7px;border-radius:50%;background:' + bc + '"></span>' : '') + '</span>';
        const badge = t.badge ? '<span class="bn-ribbon" style="--ribbon:' + bc + '">' + esc(t.badge) + '</span>' : '';
        const gifts = tierGifts(t);
        const giftRows = gifts.length ? '<div style="margin:10px -12px -12px;border-radius:0 0 6.5px 6.5px;overflow:hidden' + (on ? '' : ';opacity:0.5') + '">' + gifts.map((g, gi) => {
          const gimg = subProductImage(g.product || g.displayName);
          return '<div class="flex items-center gap-2" style="background:' + hexToRgba(bc, 0.78) + ';color:#fff;font-size:11.5px;padding:7px 12px' + (gi ? ';border-top:1px solid rgba(255,255,255,0.18)' : '') + '">' +
            '<span style="width:38px;height:38px;border-radius:5px;overflow:hidden;background:rgba(255,255,255,0.25);flex:none;display:inline-block">' +
              (gimg ? '<img src="' + esc(gimg) + '" alt="" style="width:100%;height:100%;object-fit:cover;display:block" onerror="this.remove()" />' : '') +
            '</span><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">+ ' + esc(g.displayName || g.product) + '</span></div>';
        }).join('') + '</div>' : '';
        return '<div data-ptier="' + i + '" style="position:relative;overflow:visible;border:1.5px solid ' + (on ? bc : 'var(--hair)') + ';border-radius:8px;padding:12px;margin-bottom:10px;cursor:pointer">' + badge +
          '<div class="flex items-center justify-between" style="gap:8px"><div class="flex items-center gap-2">' + radio +
            '<div><div style="font-weight:600;font-size:13.5px">' + (esc(t.title) || (t.qty + ' PCS')) + (t.tag ? ' <span style="background:' + bc + ';color:#fff;font-size:9.5px;font-weight:700;border-radius:4px;padding:2px 6px">' + esc(t.tag) + '</span>' : '') + '</div>' +
            (t.subtitle ? '<div class="muted" style="font-size:11.5px">' + esc(t.subtitle) + '</div>' : '') + '</div></div>' +
            '<div style="text-align:right"><span style="font-weight:700;color:' + bc + '">' + subMoney(t.price) + '</span>' + (t.compareAt ? ' <s class="muted" style="font-size:12px">' + subMoney(t.compareAt) + '</s>' : '') + '</div></div>' + giftRows + '</div>';
      }).join('');
      const box = (p.widgetStyle || 'radio') === 'pills'
        ? '<div style="margin:0 0 14px">' + buyBoxHtml(p) + '</div>'
        : '<div style="margin:10px 0 0">' + buyBoxHtml(p) + '</div>';
      const cta = String((bun && bun.buttonText) || '').trim() || 'Buy Now';
      const isAutoship = (p.widgetStyle || 'radio') === 'autoship';
      const oneTime = oneTimePriceOf(p);
      const rec = subscribePrice(oneTime, p);
      const ctaPay = (SUB_PREVIEW_MODE === 'onetime') ? oneTime : rec;
      const ctaLabel = isAutoship && ctaPay != null ? (cta + ' - ' + subMoney(ctaPay)) : cta;
      const ctaMode = isAutoship ? ' data-buymode="sub"' : '';
      return '<div class="i18n-skip">' + head + ((p.widgetStyle || 'radio') === 'pills' ? box + cards : cards + box) +
        '<button class="btn" style="width:100%;justify-content:center;margin-top:12px;height:44px;font-weight:600;background:' + bc + ';color:#fff;border:0;border-radius:8px;cursor:pointer"' + ctaMode + '>' + esc(ctaLabel) + '</button></div>';
    }
    const oneTime = packPriceForPlan(p);
    const rec = subscribePrice(oneTime, p);
    const save = oneTime == null ? 0 : Math.max(0, oneTime - (rec || 0));
    const deal = checkoutCadenceLabel(p && p.interval);
    const img = subProductImage(p && p.product, p && p.image);
    const priceHtml = rec == null
      ? '<div class="sub-ck-pr muted">—</div>'
      : '<div class="sub-ck-pr">' + (save ? '<s>$' + Number(oneTime).toFixed(2) + '</s>' : '') + '<strong>$' + Number(rec).toFixed(2) + '</strong></div>';
    return '<div class="sub-ck i18n-skip">' +
      '<div class="sub-ck-row">' +
        '<span class="sub-ck-img">' + (img ? '<img src="' + esc(img) + '" alt="" />' : '') + '</span>' +
        '<div style="min-width:0;flex:1"><div class="sub-ck-title">' + esc((p && p.product) || 'No product selected') + '</div></div>' +
        priceHtml +
      '</div>' +
      (showsDeliveryDetails(p) ? '<div class="sub-ck-deal">' + I.refresh + '<span>' + esc(deal) + (save ? ' (−$' + save.toFixed(2) + ')' : '') + '</span></div>' : '') +
    '</div>';
  }
  function planProductName(p) { return String((p && p.product) || '').trim(); }
  function productHandle(name) {
    return String(name || '').toLowerCase()
      .replace(/['’]/g, '')
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  function storefrontProductUrl(name) {
    const handle = productHandle(name);
    if (!handle) return '';
    const conn = (D && D.shopifyConnection) || {};
    const host = String(conn.primaryDomain || 'lavenderlabs.co').replace(/^https?:\/\//i, '').replace(/\/$/, '');
    return 'https://' + host + '/products/' + encodeURIComponent(handle);
  }
  function activePlanSiblingOf(plan) {
    const product = planProductName(plan);
    const pid = String((plan && plan.productId) || '').replace(/\D/g, '');
    const id = planKey(plan);
    if (!product && !pid) return null;
    return merchantPlans().find((x) => {
      if (planKey(x) === id || (x.status || 'active') !== 'active') return false;
      if (pid && String(x.productId || '').replace(/\D/g, '') === pid) return true;
      return planProductName(x) === product;
    }) || null;
  }
  function deactivateActivePlanSiblings(plan) {
    const product = planProductName(plan);
    const pid = String((plan && plan.productId) || '').replace(/\D/g, '');
    const id = planKey(plan);
    merchantPlans().forEach((x) => {
      if (planKey(x) === id || (x.status || 'active') !== 'active') return;
      if ((pid && String(x.productId || '').replace(/\D/g, '') === pid) || planProductName(x) === product) x.status = 'draft';
    });
  }
  function subscriptionPreviewHtml(note) {
    const onPdp = showsOnProductPage(SUB_EDIT);
    const oneTime = packPriceForPlan(SUB_EDIT);
    const save = oneTime == null ? 0 : Math.max(0, oneTime - (subscribePrice(oneTime, SUB_EDIT) || 0));
    const recurring = subscribePrice(oneTime, SUB_EDIT);
    const deal = checkoutCadenceLabel(SUB_EDIT.interval);
    const img = subProductImage(SUB_EDIT.product);
    if (onPdp) {
      const pct = SUB_EDIT.discount && SUB_EDIT.discount.type === 'percent' ? Number(SUB_EDIT.discount.value) || 0 : 0;
      const radio = (on) => '<span style="width:15px;height:15px;border-radius:50%;border:1.5px solid ' + (on ? 'var(--brand)' : 'var(--ctl)') + ';flex:none;display:inline-grid;place-items:center">' + (on ? '<span style="width:7px;height:7px;border-radius:50%;background:var(--brand)"></span>' : '') + '</span>';
      const moneyTxt = (n) => n == null ? '—' : '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return '<div class="i18n-skip" style="border:1px solid var(--hair);border-radius:12px;padding:14px;background:#fff">' +
        '<div class="muted" style="font-size:12px;margin-bottom:8px;font-weight:600">Purchase options</div>' +
        '<label style="display:flex;align-items:center;gap:8px;padding:6px 0"><span style="flex:none">' + radio(false) + '</span><span style="flex:1">One-time Purchase</span><span style="font-weight:600">' + moneyTxt(oneTime) + '</span></label>' +
        '<label style="display:flex;align-items:center;gap:8px;padding:6px 0"><span style="flex:none">' + radio(true) + '</span><span style="flex:1">Subscribe &amp; Save' + (pct ? ' <span class="pill pill-green" style="padding:0 7px">' + pct + '%</span>' : '') + '</span><span>' + (save ? '<s class="muted">' + moneyTxt(oneTime) + '</s> ' : '') + '<b>' + moneyTxt(recurring) + '</b></span></label>' +
        '<div class="muted" style="margin-top:6px;margin-left:23px;font-size:12.5px">' + esc(deal) + '</div>' +
      '</div>' +
      '<p class="muted" style="font-size:12.5px;margin-top:10px;line-height:1.55">' + esc(note || '') + '</p>';
    }
    const priceHtml = recurring == null
      ? '<div class="sub-ck-pr muted">—</div>'
      : '<div class="sub-ck-pr">' + (save ? '<s>$' + Number(oneTime).toFixed(2) + '</s>' : '') + '<strong>$' + Number(recurring).toFixed(2) + '</strong></div>';
    return '<div class="sub-ck i18n-skip">' +
      '<div class="sub-ck-row">' +
        '<span class="sub-ck-img">' + (img ? '<img src="' + esc(img) + '" alt="" />' : '') + '</span>' +
        '<div style="min-width:0;flex:1"><div class="sub-ck-title">' + esc(SUB_EDIT.product || 'No product selected') + '</div></div>' +
        priceHtml +
      '</div>' +
      (showsDeliveryDetails(SUB_EDIT) ? '<div class="sub-ck-deal">' + I.refresh + '<span>' + esc(deal) + (save ? ' (−$' + save.toFixed(2) + ')' : '') + '</span></div>' : '') +
    '</div>' +
    '<p class="muted" style="font-size:12.5px;margin-top:10px;line-height:1.55">' + esc(note || '') + '</p>';
  }

  const PORTAL_PAGES = [
    { id: 'list', label: 'Subscription list' },
    { id: 'detail', label: 'Subscription detail' },
    { id: 'upcoming', label: 'Upcoming orders' },
    { id: 'history', label: 'Order history' },
  ];
  const PORTAL_FLAGS = {
    list: [
      { key: 'showStatus', label: 'Show status' },
      { key: 'showNext', label: 'Show next order date' },
      { key: 'orderNow', label: 'Allow order now' },
      { key: 'skip', label: 'Allow skip' },
      { key: 'pause', label: 'Allow pause' },
      { key: 'cancel', label: 'Allow cancel' },
    ],
    detail: [
      { key: 'pauseDetail', label: 'Allow pause' },
      { key: 'cancelDetail', label: 'Allow cancel' },
      { key: 'skipDetail', label: 'Allow skip' },
      { key: 'orderNowDetail', label: 'Allow order now' },
      { key: 'reschedule', label: 'Allow reschedule' },
      { key: 'address', label: 'Allow address edit' },
    ],
    upcoming: [
      { key: 'skipUpcoming', label: 'Allow skip' },
      { key: 'orderNowUpcoming', label: 'Allow order now' },
    ],
    history: [
      { key: 'showStatusHistory', label: 'Show order status' },
    ],
  };
  const PORTAL = {
    page: 'list',
    device: 'desktop',
    menuId: '',
    listPage: 1,
    upcomingPage: 1,
    historyPage: 1,
    showStatus: true, showNext: true, pause: true, cancel: true, skip: true,
    orderNow: true, reschedule: true, quantity: true, discount: true, address: true, payment: true,
    pauseDetail: true, cancelDetail: true, skipDetail: true, orderNowDetail: true,
    skipUpcoming: true, orderNowUpcoming: true,
    showStatusHistory: true,
    shopifyAccount: true,
    contract: '20471',
  };
  const PORTAL_CONTRACTS = {
    '20471': {
      id: '20471', name: 'Coffee Office Pack', variant: 'Whole bean — 1kg', tone: 'coffee',
      every: 'Every 2 months', price: '$48.00', was: '$60.00',
      next: 'Sat, 20th December 2026',
      window: 'Sat, 20th December 2026 - Mon, 22nd December 2026',
      delivery: '22nd December 2026 - 24th December 2026',
      later: 'Sat, 20th February 2027',
      laterDelivery: '22nd February 2027 - 24th February 2027',
      orders: [
        { id: '#1038', date: 'Sat, 20th June 2026', total: '$48.00' },
        { id: '#1012', date: 'Mon, 20th April 2026', total: '$48.00' }
      ]
    },
    '20472': {
      id: '20472', name: 'Signature Blend Coffee 500g', variant: 'Ground — 500g', tone: 'blend',
      every: 'Every month', price: '$24.00', was: '$30.00', paused: true,
      next: 'Tue, 8th December 2026',
      window: 'Tue, 8th December 2026 - Thu, 10th December 2026',
      delivery: '10th December 2026 - 12th December 2026',
      later: 'Tue, 8th February 2027',
      laterDelivery: '10th February 2027 - 12th February 2027',
      orders: [
        { id: '#1024', date: 'Tue, 8th June 2026', total: '$24.00' },
        { id: '#1008', date: 'Fri, 8th May 2026', total: '$24.00' }
      ]
    },
    '20470': {
      id: '20470', name: 'Decaf Night Roast 250g', variant: 'Ground — 250g', tone: 'decaf',
      every: 'Every month', price: '$18.00', was: '$22.00', cancelled: true,
      orders: [
        { id: '#1004', date: 'Mon, 20th April 2026', total: '$18.00' }
      ]
    }
  };
  const PORTAL_PAGE_SIZE = 20;
  const PORTAL_LIST = ['20471', '20472', '20470'];
  [
    'Morning Ritual Espresso', 'Lavender Cocoa Roast', 'Harbor Light Blend', 'Cedar Smoke Dark Roast',
    'Sunday Market Filter', 'Alpine Honey Process', 'Northwind Decaf', 'Amber Estate Espresso',
    'Rain City Blend', 'Orchard Lot Pour Over', 'Midnight Oil Espresso', 'Maple Kiln Roast',
    'Coastline Washed', 'Studio Batch No. 3', 'Winter Fig Decaf', 'Copper Kettle Espresso',
    'Meadow Lot Filter', 'Ink and Bean House Blend', 'First Light Espresso', 'Glasshouse Decaf',
    'Riverstone Blend', 'Late Shift Espresso'
  ].forEach(function (name, i) {
    const preset = [
      { variant: 'Whole bean — 1kg', tone: 'coffee', every: 'Every 2 months', price: '$48.00', was: '$60.00', day: 20 },
      { variant: 'Ground — 500g', tone: 'blend', every: 'Every month', price: '$24.00', was: '$30.00', day: 8 },
      { variant: 'Ground — 250g', tone: 'decaf', every: 'Every month', price: '$18.00', was: '$22.00', day: 15 }
    ][i % 3];
    const everyMonths = preset.every === 'Every month' ? 1 : 2;
    const anchor = { y: 2026, m: 12, d: preset.day };
    const shifted = new Date(Date.UTC(anchor.y, anchor.m - 1 + (i % 5), anchor.d));
    const start = { y: shifted.getUTCFullYear(), m: shifted.getUTCMonth() + 1, d: shifted.getUTCDate() };
    const later = new Date(Date.UTC(start.y, start.m - 1 + everyMonths, start.d));
    const id = String(20473 + i);
    PORTAL_CONTRACTS[id] = {
      id: id, name: name, variant: preset.variant, tone: preset.tone, every: preset.every,
      price: preset.price, was: preset.was, paused: i === 3,
      anchor: start,
      laterAnchor: { y: later.getUTCFullYear(), m: later.getUTCMonth() + 1, d: later.getUTCDate() },
      orders: [{ id: '#' + (1101 + i), date: 'Mon, 20th April 2026', total: preset.price }]
    };
    PORTAL_LIST.push(id);
  });
  function portalContract() { return PORTAL_CONTRACTS[PORTAL.contract] || PORTAL_CONTRACTS['20471']; }
  function portalAnchorLabel(anchor, withWeekday) {
    const dt = new Date(Date.UTC(anchor.y, anchor.m - 1, anchor.d));
    const zh = !!(window.I18N && window.I18N.lang === 'zh');
    const week = dt.getUTCDay();
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const wkEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const wkZh = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    if (zh) return anchor.y + '年' + anchor.m + '月' + anchor.d + '日' + (withWeekday ? '，' + wkZh[week] : '');
    const v = anchor.d % 100;
    const suffix = (v >= 11 && v <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[anchor.d % 10] || 'th');
    const text = anchor.d + suffix + ' ' + months[anchor.m - 1] + ' ' + anchor.y;
    return withWeekday ? wkEn[week] + ', ' + text : text;
  }
  function portalNextLabel(contract, withWeekday) {
    if (contract.anchor) return portalAnchorLabel(contract.anchor, withWeekday);
    const raw = contract.next || '';
    return withWeekday ? raw : raw.replace(/^[A-Za-z]{3}, /, '');
  }
  function portalLaterLabel(contract, withWeekday) {
    if (contract.laterAnchor) return portalAnchorLabel(contract.laterAnchor, withWeekday);
    const raw = contract.later || '';
    return withWeekday ? raw : raw.replace(/^[A-Za-z]{3}, /, '');
  }
  function portalSavedAddress() {
    if (!PORTAL.shippingAddress) {
      PORTAL.shippingAddress = { country: 'US', firstName: 'Grace', lastName: 'Lee', address1: '118 King Street', address2: 'Suite 6', city: 'Seattle', province: 'WA', zip: '98101' };
    }
    return PORTAL.shippingAddress;
  }
  function portalAddressHtml() {
    const address = portalSavedAddress();
    const lines = [address.firstName + ' ' + address.lastName, address.address1];
    if (address.address2) lines.push(address.address2);
    lines.push(address.city + ', ' + address.province + ' ' + address.zip);
    lines.push(portalGeoCountry(address.country).name);
    return lines.map(esc).join('<br>');
  }
  function portalAddressControl(address, errors, key, label, control) {
    const message = errors && errors[key];
    return '<label class="ap-field"><span>' + label + '</span>' + control + (message ? '<em>' + message + '</em>' : '') + '</label>';
  }
  function portalAddressInput(address, errors, key) {
    return '<input class="ap-dialog-input' + (errors && errors[key] ? ' is-error' : '') + '" data-portal-field="' + key + '" value="' + esc(address[key] || '') + '">';
  }
  function portalGeoCountry(iso) {
    for (let i = 0; i < SA_GEO.length; i++) if (SA_GEO[i].iso === iso) return SA_GEO[i];
    return SA_GEO[0];
  }
  function portalStateValue(state) {
    return (state.aliases && state.aliases[0]) || state.name;
  }
  function portalCountryOptions(selected) {
    return SA_GEO.map(function (country) {
      return '<option value="' + country.iso + '"' + (country.iso === selected ? ' selected' : '') + '>' + esc(country.name) + '</option>';
    }).join('');
  }
  function portalStateOptions(iso, selected) {
    return portalGeoCountry(iso).states.map(function (state) {
      const value = portalStateValue(state);
      return '<option value="' + esc(value) + '"' + (value === selected ? ' selected' : '') + '>' + esc(state.name) + '</option>';
    }).join('');
  }
  function portalStateLabel(iso) {
    if (iso === 'CA') return 'Province';
    if (iso === 'GB' || iso === 'SG') return 'Region';
    return 'State';
  }
  function portalEveryParts(contract) {
    if (contract.interval && contract.interval.count) return { count: contract.interval.count, unit: contract.interval.unit === 'week' ? 'week' : 'month' };
    const text = contract.every || '';
    if (text === 'Every week') return { count: 1, unit: 'week' };
    const weeks = /^Every (\d+) weeks$/.exec(text);
    if (weeks) return { count: Number(weeks[1]), unit: 'week' };
    const months = /^Every (\d+) months$/.exec(text);
    if (months) return { count: Number(months[1]), unit: 'month' };
    return { count: 1, unit: 'month' };
  }
  function portalEveryLabel(count, unit) {
    if (unit === 'week') return count === 1 ? 'Every week' : 'Every ' + count + ' weeks';
    return count === 1 ? 'Every month' : 'Every ' + count + ' months';
  }
  function portalShiftDate(anchor, count, unit, steps) {
    const dt = unit === 'week'
      ? new Date(Date.UTC(anchor.y, anchor.m - 1, anchor.d + count * 7 * steps))
      : new Date(Date.UTC(anchor.y, anchor.m - 1 + count * steps, anchor.d));
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  }
  function portalEditDialog() {
    if (PORTAL.page !== 'detail' || !PORTAL.edit) return '';
    const actions = '<div class="ap-side-actions"><button type="button" class="ap-outline" data-portal-do="close-edit">Cancel</button><button type="button" class="ap-primary" data-portal-do="' + (PORTAL.edit === 'frequency' ? 'save-frequency' : 'save-address') + '">Save</button></div>';
    let body = '';
    if (PORTAL.edit === 'frequency') {
      const parts = PORTAL.frequencyDraft || portalEveryParts(portalContract());
      const error = PORTAL.frequencyError;
      body = '<b>Order frequency</b><label class="ap-field"><span>Deliver every</span><div class="ap-freq">' +
        '<input class="ap-dialog-input' + (error ? ' is-error' : '') + '" type="number" min="1" max="365" inputmode="numeric" data-portal-field="every-count" value="' + esc(String(parts.count)) + '">' +
        '<select class="ap-dialog-input" data-portal-field="every-unit"><option value="week"' + (parts.unit === 'week' ? ' selected' : '') + '>Week</option><option value="month"' + (parts.unit !== 'week' ? ' selected' : '') + '>Month</option></select>' +
        '</div>' + (error ? '<em>' + esc(error) + '</em>' : '') + '</label>';
    } else {
      const address = PORTAL.addressDraft || portalSavedAddress();
      const errors = PORTAL.addressErrors || {};
      const field = function (key, label) {
        return portalAddressControl(address, errors, key, label, portalAddressInput(address, errors, key));
      };
      body = '<b>Edit address</b><div class="ap-address">' +
        portalAddressControl(address, errors, 'country', 'Country/region', '<select class="ap-dialog-input' + (errors.country ? ' is-error' : '') + '" data-portal-field="country">' + portalCountryOptions(address.country) + '</select>') +
        '<div class="ap-field-row">' + field('firstName', 'First name') + field('lastName', 'Last name') + '</div>' +
        field('address1', 'Address') +
        field('address2', 'Apartment, suite, etc. (optional)') +
        field('city', 'City') +
        '<div class="ap-field-row">' +
          portalAddressControl(address, errors, 'province', portalStateLabel(address.country), '<select class="ap-dialog-input' + (errors.province ? ' is-error' : '') + '" data-portal-field="province">' + portalStateOptions(address.country, address.province) + '</select>') +
          field('zip', 'ZIP code') +
        '</div></div>';
    }
    return '<div class="ap-dialog"><button type="button" class="ap-dialog-mask" data-portal-do="close-edit" aria-label="Cancel"></button><div class="ap-dialog-card' + (PORTAL.edit === 'address' ? ' is-address' : '') + '">' + body + actions + '</div></div>';
  }
  let portalNoticeTimer = 0;
  function portalNotice(message) {
    PORTAL.notice = message;
    clearTimeout(portalNoticeTimer);
    portalNoticeTimer = setTimeout(function () {
      PORTAL.notice = '';
      const banner = document.querySelector('[data-portal-preview] .ap-banner');
      if (banner) banner.remove();
    }, 2600);
  }
  function portalNoticeHtml() {
    return PORTAL.notice ? '<div class="ap-banner" role="status"><i>✓</i><span>' + esc(PORTAL.notice) + '</span></div>' : '';
  }
  function portalConfirmDialog() {
    if (!PORTAL.confirm) return '';
    const pause = PORTAL.confirm.kind === 'pause';
    const title = pause ? 'Pause subscription?' : 'Cancel subscription?';
    const copy = pause
      ? 'You will not be charged, and upcoming orders will not be placed until this subscription is resumed.'
      : 'This subscription will be cancelled and no further orders will be placed. This cannot be undone.';
    const ok = pause ? 'Pause subscription' : 'Cancel subscription';
    return '<div class="ap-dialog"><button type="button" class="ap-dialog-mask" data-portal-do="close-confirm" aria-label="Keep subscription"></button><div class="ap-dialog-card is-confirm"><b>' + title + '</b><p>' + copy + '</p><div class="ap-side-actions"><button type="button" class="ap-outline" data-portal-do="close-confirm">Keep subscription</button><button type="button" class="ap-primary' + (pause ? '' : ' ap-critical') + '" data-portal-do="confirm-action">' + ok + '</button></div></div></div>';
  }
  function portalApplyConfirm() {
    const pending = PORTAL.confirm;
    if (!pending) return;
    const contract = PORTAL_CONTRACTS[pending.contractId] || portalContract();
    if (pending.kind === 'pause') contract.paused = true;
    else { contract.cancelled = true; contract.paused = false; }
    PORTAL.confirm = null;
    PORTAL.menuId = '';
    portalNotice(pending.kind === 'pause' ? 'Subscription paused' : 'Subscription cancelled');
  }
  function portalActionNotice(code) {
    const labels = { resume: 'Subscription resumed', skip: 'Order skipped', unskip: 'Order unskipped', ship: 'Next order placed' };
    portalNotice(labels[code] || code);
  }
  function portalPlaceOverlay(preview) {
    const host = (preview && preview.querySelector && preview.querySelector('.shop-acct')) || document.querySelector('[data-portal-preview] .shop-acct');
    const dialog = host && host.querySelector('.ap-dialog');
    if (!host || !dialog) return;
    const rect = host.getBoundingClientRect();
    const visibleTop = Math.max(rect.top, 0);
    const visibleBottom = Math.min(rect.bottom, window.innerHeight);
    dialog.style.top = (visibleTop - rect.top + host.scrollTop) + 'px';
    dialog.style.height = Math.max(160, visibleBottom - visibleTop) + 'px';
  }
  if (!window.__portalOverlayBound) {
    window.__portalOverlayBound = true;
    window.addEventListener('scroll', function () { portalPlaceOverlay(); }, true);
    window.addEventListener('resize', function () { portalPlaceOverlay(); });
  }
  function portalCycleCount(contract) {
    return contract.id === '20471' ? 25 : 22;
  }
  function portalCycleSkipped(contract, index) {
    return !!(contract.skipState && contract.skipState[index]);
  }
  function portalSetSkipped(contract, index, skipped) {
    if (!contract.skipState) contract.skipState = {};
    contract.skipState[index] = !!skipped;
  }
  function portalLastSkippedIndex(contract, before) {
    let found = -1;
    for (let i = 0; i < before; i++) {
      if (!portalCycleShipped(contract, i) && portalCycleSkipped(contract, i)) found = i;
    }
    return found;
  }
  function portalShipCycle(contract, index) {
    if (!contract.shipped) contract.shipped = {};
    contract.shipped[index] = true;
    if (!contract.orders) contract.orders = [];
    contract.orders.unshift({ id: '#' + (1040 + index), date: portalCycleDate(contract, index), total: contract.price });
  }
  function portalCycleShipped(contract, index) {
    return !!(contract.shipped && contract.shipped[index]);
  }
  function portalCycleDate(contract, index) {
    if (contract.interval) {
      const start = contract.anchor || (contract.id === '20472' ? { y: 2026, m: 12, d: 8 } : { y: 2026, m: 12, d: 20 });
      return portalAnchorLabel(portalShiftDate(start, contract.interval.count, contract.interval.unit, index), false);
    }
    if (index === 0) return portalNextLabel(contract, false);
    if (index === 1) return portalLaterLabel(contract, false);
    const every = contract.every === 'Every month' ? 1 : 2;
    const start = contract.anchor || (contract.id === '20472' ? { y: 2026, m: 12, d: 8 } : { y: 2026, m: 12, d: 20 });
    const dt = new Date(Date.UTC(start.y, start.m - 1 + every * index, start.d));
    return portalAnchorLabel({ y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() }, false);
  }
  function portalNextOpenCycle(contract) {
    const count = portalCycleCount(contract);
    let skipped = -1;
    for (let i = 0; i < count; i++) {
      if (portalCycleShipped(contract, i)) continue;
      if (portalCycleSkipped(contract, i)) {
        if (skipped < 0) skipped = i;
        continue;
      }
      return { index: i, skipped: false };
    }
    return skipped < 0 ? null : { index: skipped, skipped: true };
  }
  function portalPastOrders(contract) {
    const count = contract.id === '20471' ? 25 : (contract.id === '20472' ? 22 : (contract.orders || []).length);
    const orders = (contract.orders || []).slice();
    if (orders.length >= count) return orders;
    const every = contract.every === 'Every month' ? 1 : 2;
    const seed = contract.id === '20472' ? { y: 2026, m: 5, d: 8 } : { y: 2026, m: 4, d: 20 };
    let number = contract.id === '20472' ? 1000 : 990;
    for (let i = 1; orders.length < count; i += 1) {
      const dt = new Date(Date.UTC(seed.y, seed.m - 1 - every * i, seed.d));
      orders.push({
        id: '#' + number,
        date: portalAnchorLabel({ y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() }, false),
        total: contract.price
      });
      number -= 1;
    }
    return orders;
  }
  function portalPager(page, pages, attr) {
    if (pages <= 1) return '';
    const item = function (label, n, opts) {
      opts = opts || {};
      return '<button type="button" class="ap-page-btn' + (opts.on ? ' on' : '') + (opts.off ? ' is-off' : '') + '"' + (opts.off ? ' disabled' : ' ' + attr + '="' + n + '"') + '>' + label + '</button>';
    };
    const shown = [1];
    for (let n = page - 1; n <= page + 1; n++) if (n > 1 && n < pages) shown.push(n);
    if (pages > 1) shown.push(pages);
    let nums = '';
    let prev = 0;
    shown.forEach(function (n) {
      if (prev && n - prev > 1) nums += '<span class="ap-page-gap">…</span>';
      nums += item(String(n), n, { on: n === page });
      prev = n;
    });
    return '<div class="ap-pager">' + item('‹', page - 1, { off: page <= 1 }) + nums + item('›', page + 1, { off: page >= pages }) + '</div>';
  }
  function portalSnapshot() {
    return JSON.stringify({
      showStatus: !!PORTAL.showStatus, showNext: !!PORTAL.showNext, pause: !!PORTAL.pause, cancel: !!PORTAL.cancel,
      skip: !!PORTAL.skip, orderNow: !!PORTAL.orderNow, reschedule: !!PORTAL.reschedule, quantity: !!PORTAL.quantity,
      discount: !!PORTAL.discount, address: !!PORTAL.address, payment: !!PORTAL.payment,
      pauseDetail: !!PORTAL.pauseDetail, cancelDetail: !!PORTAL.cancelDetail, skipDetail: !!PORTAL.skipDetail, orderNowDetail: !!PORTAL.orderNowDetail,
      skipUpcoming: !!PORTAL.skipUpcoming, orderNowUpcoming: !!PORTAL.orderNowUpcoming,
      showStatusHistory: !!PORTAL.showStatusHistory,
      shopifyAccount: PORTAL.shopifyAccount !== false,
    });
  }
  let PORTAL_ORIGIN = portalSnapshot();
  function portalDirty() { return portalSnapshot() !== PORTAL_ORIGIN; }
  function portalOn(key) { return !!PORTAL[key]; }
  function portalPhoto(tone, thumb) {
    const file = tone === 'blend' ? 'blend.jpg' : (tone === 'decaf' ? 'decaf.jpg' : 'office.jpg');
    return '<img class="ap-shot' + (thumb ? ' is-thumb' : '') + '" src="assets/portal/' + file + '?v=20261201-portal86" alt="">';
  }
  const PORTAL_COPY = [
    ['Subscription management', '订阅管理'],
    ['Product in this Subscription', '此订阅中的商品'],
    ['Skipped for upcoming order', '已跳过即将到来的订单'],
    ['No order attributes added', '未添加订单属性'],
    ['Additional Order Details', '其他订单信息'],
    ['Minimum number of orders:', '最少订单数：'],
    ['Maximum number of orders:', '最多订单数：'],
    ['Credit Card · Visa ending in 4242', '信用卡 · Visa 尾号 4242'],
    ['Card holder name:', '持卡人：'],
    ['Enter a discount code', '输入折扣码'],
    ['No order note added', '未添加订单备注'],
    ['Unskip For Next Order', '恢复下次订单'],
    ['Skip For Next Order', '跳过下次订单'],
    ['Ship Next Order Now', '立即发货'],
    ['This subscription is paused. Upcoming orders will not be placed until it is resumed.', '此订阅已暂停，恢复前不会生成即将到来的订单。'],
    ['Resume Subscription', '恢复订阅'],
    ['Pause Subscription', '暂停订阅'],
    ['Cancel Subscription', '取消订阅'],
    ['View Order Details', '查看订单详情'],
    ['Pickup &amp; Delivery', '取货与配送'],
    ['Pickup & Delivery', '取货与配送'],
    ['Ship to address', '配送'],
    ['Add Discount Code', '添加折扣码'],
    ['Standard shipping', '标准配送'],
    ['Shipping Address', '收货地址'],
    ['Apartment, suite, etc. (optional)', '公寓、套房等（选填）'],
    ['Select a country/region', '请选择国家/地区'],
    ['Enter a first name', '请输入名字'],
    ['Enter a last name', '请输入姓氏'],
    ['Enter an address', '请输入地址'],
    ['Enter a ZIP code', '请输入邮政编码'],
    ['Select a state', '请选择州'],
    ['Enter a city', '请输入城市'],
    ['Country/region', '国家/地区'],
    ['United States', '美国'],
    ['United Kingdom', '英国'],
    ['Canada', '加拿大'],
    ['Australia', '澳大利亚'],
    ['Germany', '德国'],
    ['Singapore', '新加坡'],
    ['Province', '省'],
    ['Region', '地区'],
    ['Edit address', '编辑地址'],
    ['First name', '名字'],
    ['Last name', '姓氏'],
    ['Washington', '华盛顿州'],
    ['ZIP code', '邮政编码'],
    ['Address', '地址'],
    ['State', '州'],
    ['City', '城市'],
    ['You will not be charged, and upcoming orders will not be placed until this subscription is resumed.', '暂停后不会扣款，也不会继续下单，直到恢复订阅。'],
    ['This subscription will be cancelled and no further orders will be placed. This cannot be undone.', '订阅会被取消，之后不会再下单。此操作无法撤销。'],
    ['Order frequency updated', '订单频率已更新'],
    ['Shipping address updated', '收货地址已更新'],
    ['Subscription cancelled', '订阅已取消'],
    ['Subscription resumed', '订阅已恢复'],
    ['Pause subscription?', '暂停订阅？'],
    ['Cancel subscription?', '取消订阅？'],
    ['Keep subscription', '保留订阅'],
    ['Pause subscription', '暂停订阅'],
    ['Cancel subscription', '取消订阅'],
    ['Subscription paused', '订阅已暂停'],
    ['Next order placed', '下一笔订单已生成'],
    ['Order unskipped', '已恢复此订单'],
    ['Order skipped', '已跳过此订单'],
    ['Payment Details', '支付信息'],
    ['Order Attributes', '订单属性'],
    ['Loyalty Details', '会员详情'],
    ['See more details', '查看详情'],
    ['Split Contract', '拆分合同'],
    ['Merge Contract', '合并合同'],
    ['Every 2 months', '每 2 个月'],
    ['Every 3 months', '每 3 个月'],
    ['Every week', '每周'],
    ['Deliver every', '配送间隔'],
    ['Enter a whole number from 1 to 365', '请输入 1 到 365 的整数'],
    ['Order frequency', '订单频率'],
    ['Upcoming Orders', '即将下单'],
    ['Upcoming Order', '即将下单'],
    ['Next Order Date:', '下次订单日期：'],
    ['Next Delivery Date', '下次送达日期'],
    ['Billing Attempt:', '扣款时间：'],
    ['Swap Product', '更换商品'],
    ['Add Product', '添加商品'],
    ['More Action', '更多操作'],
    ['Skip Order', '跳过订单'],
    ['Unskip Order', '恢复订单'],
    ['Past Orders', '历史订单'],
    ['Order Date:', '订单日期：'],
    ['Order Total:', '订单合计：'],
    ['Order Note', '订单备注'],
    ['Next Order', '下次订单'],
    ['Every month', '每月'],
    ['weeks', '周'],
    ['months', '个月'],
    ['Week', '周'],
    ['Month', '月'],
    ['Every ', '每 '],
    ['Save', '保存'],
    ['Cancel', '取消'],
    ['Ship Date', '发货日期'],
    ['Whole bean — 1kg', '整豆 — 1kg'],
    ['Ground — 500g', '研磨 — 500g'],
    ['Subtotal', '小计'],
    ['Shipping', '运费'],
    ['Reschedule', '改期'],
    ['Quantity:', '数量：'],
    ['Variant:', '规格：'],
    ['Price:', '价格：'],
    ['Details', '详情'],
    ['Queued', '排队中'],
    ['Skipped', '已跳过'],
    ['Paid', '已付款'],
    ['Active', '生效中'],
    ['Paused', '已暂停'],
    ['Cancelled', '已取消'],
    ['This subscription is cancelled. There are no upcoming orders.', '此订阅已取消，没有即将到来的订单。'],
    ['Ground — 250g', '研磨 — 250g'],
    ['Apply', '使用'],
    ['Delete', '删除'],
    ['Total', '合计'],
    ['Edit', '编辑'],
    ['Orders', '订单'],
    ['Profile', '个人资料'],
    ['Subscriptions', '订阅'],
    ['Subscription', '订阅'],
    ['Type', '类型'],
    ['Time', '时间'],
    ['View more', '查看更多'],
    ['10:00 AM', '上午 10:00'],
    ['Card expiry:', '有效期：'],
    ['Sat, 20th December 2026', '2026年12月20日，周六'],
    ['20th December 2026', '2026年12月20日'],
    ['8th December 2026', '2026年12月8日'],
    ['Tue, 8th December 2026', '2026年12月8日，周二'],
    ['Mon, 22nd December 2026', '2026年12月22日，周一'],
    ['22nd December 2026', '2026年12月22日'],
    ['24th December 2026', '2026年12月24日'],
    ['22nd February 2027', '2027年2月22日'],
    ['24th February 2027', '2027年2月24日'],
    ['10th December 2026', '2026年12月10日'],
    ['12th December 2026', '2026年12月12日'],
    ['10th February 2027', '2027年2月10日'],
    ['12th February 2027', '2027年2月12日'],
    ['Wed, 24th December 2026', '2026年12月24日，周三'],
    ['Sat, 20th February 2027', '2027年2月20日，周六'],
    ['Mon, 22nd February 2027', '2027年2月22日，周一'],
    ['Wed, 24th February 2027', '2027年2月24日，周三'],
    ['Sat, 20th June 2026', '2026年6月20日，周六'],
    ['20th June 2026', '2026年6月20日'],
    ['Mon, 20th April 2026', '2026年4月20日，周一'],
    ['20th April 2026', '2026年4月20日'],
    ['8th June 2026', '2026年6月8日'],
    ['8th May 2026', '2026年5月8日'],
    ['Thu, 10th December 2026', '2026年12月10日，周四'],
    ['Sat, 12th December 2026', '2026年12月12日，周六'],
    ['Tue, 8th February 2027', '2027年2月8日，周二'],
    ['Thu, 10th February 2027', '2027年2月10日，周四'],
    ['Sat, 12th February 2027', '2027年2月12日，周六'],
    ['Tue, 8th June 2026', '2026年6月8日，周二'],
    ['Fri, 8th May 2026', '2026年5月8日，周五']
  ].sort(function (a, b) { return b[0].length - a[0].length; });
  function pt(text) {
    if (!(window.I18N && window.I18N.lang === 'zh')) return text;
    for (let i = 0; i < PORTAL_COPY.length; i++) if (PORTAL_COPY[i][0] === text) return PORTAL_COPY[i][1];
    return text;
  }
  function portalLocalize(html) {
    if (!(window.I18N && window.I18N.lang === 'zh')) return html;
    PORTAL_COPY.forEach(function (pair) { html = html.split(pair[0]).join(pair[1]); });
    return html;
  }
  function portalStatus(contract) {
    if (contract.cancelled) return { label: 'Cancelled', badge: 'off' };
    if (contract.paused) return { label: 'Paused', badge: 'wait' };
    return { label: 'Active', badge: 'ok' };
  }
  function portalMenu(card) {
    if (card.cancelled) return '';
    const open = PORTAL.menuId === card.id;
    const items = [];
    if (card.paused) {
      if (portalOn('pause')) items.push('Resume Subscription');
      if (portalOn('cancel')) items.push('Cancel Subscription');
    } else {
      if (portalOn('orderNow')) items.push('Ship Next Order Now');
      if (portalOn('skip')) items.push('Skip Order');
      if (portalOn('pause')) items.push('Pause Subscription');
      if (portalOn('cancel')) items.push('Cancel Subscription');
    }
    if (!items.length) return '';
    const menu = open ? '<div class="ap-menu">' + items.map(function (label) {
      const code = label === 'Ship Next Order Now' ? 'ship' : (label === 'Skip Order' ? 'skip' : (label === 'Resume Subscription' ? 'resume' : (label === 'Pause Subscription' ? 'pause' : 'cancel')));
      return '<button type="button" class="' + (code === 'cancel' ? 'danger' : '') + '" data-portal-act="' + code + '" data-portal-contract="' + card.id + '">' + label + '</button>';
    }).join('') + '</div>' : '';
    return '<div class="ap-more"><button type="button" class="ap-ghost' + (open ? ' on' : '') + '" data-portal-menu="' + card.id + '">More Action<svg class="ap-caret" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.2 4.4 6 8.1l3.8-3.7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' + menu + '</div>';
  }
  function portalListCard(card) {
    const badge = portalOn('showStatus') ? '<span class="as-status ' + card.badge + '"><i></i>' + card.status + '</span>' : '';
    const cal = '<svg class="as-cal" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M7.75 3.5a.75.75 0 0 0-1.5 0v.407a3.075 3.075 0 0 0-.702.252 3.75 3.75 0 0 0-1.64 1.639c-.226.444-.32.924-.365 1.47-.043.531-.043 1.187-.043 2v1.464c0 .813 0 1.469.043 2 .045.546.14 1.026.366 1.47a3.75 3.75 0 0 0 1.639 1.64c.444.226.924.32 1.47.365.531.043 1.187.043 2 .043h3.383c.323 0 .542 0 .735-.02a3.75 3.75 0 0 0 3.344-3.344c.02-.193.02-.412.02-.735v-2.883c0-.813 0-1.469-.043-2-.045-.546-.14-1.026-.366-1.47a3.75 3.75 0 0 0-1.639-1.64 3.076 3.076 0 0 0-.702-.251v-.407a.75.75 0 0 0-1.5 0v.259c-.373-.009-.794-.009-1.268-.009h-1.964c-.474 0-.895 0-1.268.009v-.259Zm-1.521 1.995c.197-.1.458-.17.912-.207.462-.037 1.057-.038 1.909-.038h1.9c.853 0 1.447 0 1.91.038.453.037.714.107.912.207.423.216.767.56.983.984.1.197.17.458.207.912.014.18.024.38.029.609h-9.982c.006-.228.015-.429.03-.61.036-.453.106-.714.206-.911a2.25 2.25 0 0 1 .984-.984Zm-1.229 4.005v1.2c0 .853 0 1.447.038 1.91.037.453.107.714.207.912.216.423.56.767.984.983.197.1.458.17.912.207.462.037 1.057.038 1.909.038h3.306c.385 0 .52-.001.626-.012a2.25 2.25 0 0 0 2.006-2.006c.011-.106.012-.241.012-.626v-2.606h-10Z"/></svg>';
    const next = portalOn('showNext') && card.next ? '<div><em>Next Order</em><b class="as-date">' + cal + '<span>' + card.next + '</span></b></div>' : '';
    return '<article class="ap-card as-list"><div class="as-list-top"><div class="as-list-photo">' + portalPhoto(card.tone) + '</div><div class="as-list-main"><div class="as-list-title"><h3>' + card.name + '</h3>' + badge + '</div>' +
      '<div class="ap-id">Subscription #' + card.id + '</div>' +
      '<div class="ap-meta">' + next + '<div><em>Order frequency</em><b class="as-date"><span>' + card.every + '</span></b></div></div></div></div>' +
      '<div class="ap-money"><div><span>Total</span><b>' + card.total + '</b></div></div>' +
      '<div class="ap-card-actions"><button type="button" class="ap-primary" data-portal-go="detail" data-portal-contract="' + card.id + '">See more details</button>' + portalMenu(card) + '</div></article>';
  }
  function portalSubHead(active) {
    const tabs = ['Details', 'Upcoming Orders', 'Past Orders'].map(function (name) {
      const page = name === 'Upcoming Orders' ? 'upcoming' : (name === 'Past Orders' ? 'history' : 'detail');
      return '<button type="button" class="' + (name === active ? 'on' : '') + '" data-portal-go="' + page + '">' + name + '</button>';
    }).join('');
    const contract = portalContract();
    const state = portalStatus(contract);
    const pause = !contract.cancelled && portalOn('pauseDetail') ? '<button type="button" class="ap-outline" data-portal-do="' + (contract.paused ? 'resume' : 'pause') + '">' + (contract.paused ? 'Resume Subscription' : 'Pause Subscription') + '</button>' : '';
    const cancel = !contract.cancelled && portalOn('cancelDetail') ? '<button type="button" class="ap-outline" data-portal-do="cancel">Cancel Subscription</button>' : '';
    const actions = (pause || cancel) ? '<div class="ap-head-actions">' + pause + cancel + '</div>' : '';
    const badge = '<span class="as-status ' + state.badge + '"><i></i>' + state.label + '</span>';
    return '<div class="ap-subhead"><div class="ap-head"><div class="ap-head-title"><button type="button" class="ap-back" data-portal-go="list">← Subscription #' + contract.id + '</button><span class="as-status ap-status-mobile ' + state.badge + '"><i></i>' + state.label + '</span></div>' + actions + '</div><div class="ap-tabbar"><div class="ap-tabs">' + tabs + '</div>' + badge + '</div></div>';
  }
  function portalCycleItem(item) {
    return '<div class="as-item"><div class="as-thumb">' + portalPhoto(item.tone, true) + '<span>' + item.n + '</span></div><div><b>' + item.name + '</b>' + (item.variant ? '<div>' + item.variant + '</div>' : '') +
      (item.meta ? '<div>' + item.meta + '</div>' : '') + (item.chip ? '<div class="as-chip">' + item.chip + '</div>' : '') + '</div></div>';
  }
  function portalPreview() {
    const listAll = PORTAL_LIST.map(function (id) { return PORTAL_CONTRACTS[id]; });
    const listPages = Math.max(1, Math.ceil(listAll.length / PORTAL_PAGE_SIZE));
    const listPage = Math.min(Math.max(1, PORTAL.listPage || 1), listPages);
    PORTAL.listPage = listPage;
    const list = '<div class="ap-page"><h2>Subscriptions</h2><div class="ap-grid">' +
      listAll.slice((listPage - 1) * PORTAL_PAGE_SIZE, listPage * PORTAL_PAGE_SIZE).map(function (item) {
        const status = item.cancelled ? 'Cancelled' : (item.paused ? 'Paused' : 'Active');
        return portalListCard({
          id: item.id, name: item.name, next: item.cancelled ? '' : (function () { const focus = portalNextOpenCycle(item); return focus ? portalCycleDate(item, focus.index) : ''; })(), every: item.every, total: item.price,
          status: status, badge: item.cancelled ? 'off' : (item.paused ? 'wait' : 'ok'), tone: item.tone, cancelled: !!item.cancelled, paused: !!item.paused
        });
      }).join('') +
      '</div>' + portalPager(listPage, listPages, 'data-portal-lpage') + '</div>';
    const prod = function (item) {
      return '<div class="as-prod"><div class="as-thumb">' + portalPhoto(item.tone, true) + '<span>1</span></div><div class="as-prod-main"><div class="as-prod-top"><div><b>' + item.name + '</b><div class="as-var">' + item.variant + '</div></div><div class="as-prices">' + (item.was ? '<s>' + item.was + '</s>' : '') + '<b>' + item.price + '</b></div></div>' +
        (item.chips || '') + '</div></div>';
    };
    const freqPencil = '<button type="button" class="ap-icon" data-portal-do="edit-frequency" aria-label="Edit">✎</button>';
    const addrPencil = '<button type="button" class="ap-icon" data-portal-do="edit-address" aria-label="Edit">✎</button>';
    const contract = portalContract();
    const focus = portalNextOpenCycle(contract);
    const focusDate = focus ? portalCycleDate(contract, focus.index) : portalNextLabel(contract, false);
    const skippedIndex = (!contract.cancelled && !contract.paused && focus) ? portalLastSkippedIndex(contract, focus.index) : -1;
    const skippedRow = skippedIndex < 0 ? '' : '<div class="as-skipped-row"><div class="as-when"><b>' + portalCycleDate(contract, skippedIndex) + '</b></div>' +
      (portalOn('skipDetail') ? '<button type="button" class="ap-outline" data-portal-do="unskip" data-portal-cycle="' + skippedIndex + '">Unskip Order</button>' : '<span class="as-queued wait">Skipped</span>') +
      '</div>';
    const focusActions = !focus ? '' : (focus.skipped
      ? (portalOn('skipDetail') ? '<div class="ap-side-actions"><button type="button" class="ap-outline" data-portal-do="unskip" data-portal-cycle="' + focus.index + '">Unskip Order</button></div>' : '')
      : ((portalOn('orderNowDetail') || portalOn('skipDetail'))
        ? '<div class="ap-side-actions">' +
          (portalOn('orderNowDetail') ? '<button type="button" class="ap-primary" data-portal-do="ship" data-portal-cycle="' + focus.index + '">Ship Next Order Now</button>' : '') +
          (portalOn('skipDetail') ? '<button type="button" class="ap-outline" data-portal-do="skip" data-portal-cycle="' + focus.index + '">Skip Order</button>' : '') +
          '</div>'
        : ''));
    const detail = '<div class="ap-page as-sub">' + portalSubHead('Details') +
      '<div class="ap-split"><section class="as-panel"><div class="ap-block-h"><b>Product in this Subscription</b></div>' +
      prod({ tone: contract.tone, name: contract.name, variant: contract.variant, was: contract.was, price: contract.price }) +
      '<div class="ap-totals"><div><span>Total</span><b>USD ' + contract.price + '</b></div></div></section><aside>' +
      (contract.cancelled
        ? '<section class="ap-side-card"><div class="ap-block-h"><b>Upcoming Order</b></div><div class="ap-muted">This subscription is cancelled. There are no upcoming orders.</div></section>'
        : contract.paused
          ? '<section class="ap-side-card"><div class="ap-block-h"><b>Upcoming Order</b></div><div class="as-when"><b>' + portalNextLabel(contract, false) + '</b></div><div class="ap-muted">This subscription is paused. Upcoming orders will not be placed until it is resumed.</div></section>'
          : '<section class="ap-side-card"><div class="ap-block-h"><b>Upcoming Order</b></div>' + skippedRow + '<div class="as-when"><b>' + focusDate + '</b></div>' + focusActions + '</section>') +
      '<section class="ap-side-card"><div class="ap-block-h"><b>Order frequency</b>' + (!contract.cancelled && portalOn('reschedule') ? freqPencil : '') + '</div><div>' + contract.every + '</div></section>' +
      '<section class="ap-side-card"><div class="ap-block-h"><b>Shipping Address</b>' + (!contract.cancelled && portalOn('address') ? addrPencil : '') + '</div><div>' + portalAddressHtml() + '</div></section>' +
      '</aside></div></div>';
    const line = { n: '1', tone: contract.tone, name: contract.name, variant: contract.variant, qty: '1' };
    const upcomingPageSize = PORTAL_PAGE_SIZE;
    const upcomingCycles = (function () {
      if (contract.cancelled) return [];
      const count = portalCycleCount(contract);
      const cycles = [];
      let opened = false;
      for (let i = 0; i < count; i++) {
        if (portalCycleShipped(contract, i)) continue;
        const date = portalCycleDate(contract, i);
        const skipped = !contract.paused && portalCycleSkipped(contract, i);
        let action = '';
        if (!contract.paused && skipped && portalOn('skipUpcoming')) {
          action = '<button type="button" class="ap-outline" data-portal-do="unskip" data-portal-cycle="' + i + '">Unskip Order</button>';
        } else if (!contract.paused && !skipped && !opened) {
          opened = true;
          action = (portalOn('orderNowUpcoming') ? '<button type="button" class="ap-primary" data-portal-do="ship" data-portal-cycle="' + i + '">Ship Next Order Now</button>' : '') +
            (portalOn('skipUpcoming') ? '<button type="button" class="ap-outline" data-portal-do="skip" data-portal-cycle="' + i + '">Skip Order</button>' : '');
        }
        cycles.push({ date: date, badge: contract.paused ? 'Paused' : (skipped ? 'Skipped' : 'Queued'), action: action });
      }
      return cycles;
    })();
    const upcomingPages = Math.max(1, Math.ceil(upcomingCycles.length / upcomingPageSize));
    const upcomingPage = Math.min(Math.max(1, PORTAL.upcomingPage || 1), upcomingPages);
    PORTAL.upcomingPage = upcomingPage;
    const upcomingSlice = upcomingCycles.slice((upcomingPage - 1) * upcomingPageSize, upcomingPage * upcomingPageSize);
    const upcomingPager = portalPager(upcomingPage, upcomingPages, 'data-portal-upage');
    const upcomingCard = function (cycle) {
      return '<article class="as-cycle"><div class="as-cycle-top"><div><b>' + cycle.date + '</b></div><div class="as-cycle-actions"><span class="as-queued' + (cycle.badge === 'Skipped' ? ' wait' : '') + '">' + cycle.badge + '</span></div></div><div class="as-box">' +
        portalCycleItem(line) +
        '</div><div class="ap-totals"><div><span>Total</span><b>USD ' + contract.price + '</b></div></div>' +
        (cycle.action ? '<div class="as-cycle-links">' + cycle.action + '</div>' : '') + '</article>';
    };
    const upcoming = contract.cancelled
      ? '<div class="ap-page as-sub">' + portalSubHead('Upcoming Orders') + '<div class="ap-muted">This subscription is cancelled. There are no upcoming orders.</div></div>'
      : '<div class="ap-page as-sub">' + portalSubHead('Upcoming Orders') +
      upcomingSlice.map(upcomingCard).join('') + upcomingPager + '</div>';
    const historyOrders = portalPastOrders(contract);
    const historyPages = Math.max(1, Math.ceil(historyOrders.length / PORTAL_PAGE_SIZE));
    const historyPage = Math.min(Math.max(1, PORTAL.historyPage || 1), historyPages);
    PORTAL.historyPage = historyPage;
    const historyPager = portalPager(historyPage, historyPages, 'data-portal-hpage');
    const history = '<div class="ap-page as-sub">' + portalSubHead('Past Orders') + historyOrders.slice((historyPage - 1) * PORTAL_PAGE_SIZE, historyPage * PORTAL_PAGE_SIZE).map(function (order) {
      const status = '<span class="as-status ok' + (portalOn('showStatusHistory') ? '' : ' is-idle') + '"><i></i>Paid</span>';
      return '<article class="as-cycle"><div class="as-oid">' + order.id + '</div><div class="as-history-date"><b>Order Date: ' + order.date.replace(/^[A-Za-z]{3}, /, '') + '</b>' + status + '</div><div class="as-box">' +
        portalCycleItem(line) +
        '</div><div class="as-total">Order Total: ' + order.total + '</div><div class="as-cycle-links"><button type="button" class="ap-outline">View Order Details</button></div></article>';
    }).join('') + historyPager + '</div>';
    const body = PORTAL.page === 'detail' ? detail : (PORTAL.page === 'upcoming' ? upcoming : (PORTAL.page === 'history' ? history : list));
    const mobile = PORTAL.device === 'mobile';
    return portalLocalize('<div class="ap i18n-skip"><div class="shop-acct' + (mobile ? ' is-mobile' : ' is-desktop') + '"><div class="shop-acct-top"><b>Lavender Labs</b><i>G</i></div><div class="shop-acct-body"><nav><span>Orders</span><span>Profile</span><span class="on">Subscriptions</span></nav><main><div class="ap-narrow">' + portalNoticeHtml() + body + '</div></main></div>' + (PORTAL.confirm ? portalConfirmDialog() : portalEditDialog()) + '</div></div>');
  }
  function portalScroller() {
    return document.querySelector('.shell-view') || document.querySelector('.settings-content');
  }
  function ensurePortalStyle(css) {
    let node = document.getElementById('bc-portal-style');
    if (!node) {
      node = document.createElement('style');
      node.id = 'bc-portal-style';
      document.head.appendChild(node);
    }
    if (node.textContent !== css) node.textContent = css;
  }
  function bindPortalPreview(preview) {
    if (!preview) return;
    preview.onclick = function (event) {
      const lpage = event.target.closest('[data-portal-lpage]');
      if (lpage) {
        PORTAL.listPage = Number(lpage.getAttribute('data-portal-lpage')) || 1;
        renderCustomerPortal();
        return;
      }
      const upage = event.target.closest('[data-portal-upage]');
      if (upage) {
        PORTAL.upcomingPage = Number(upage.getAttribute('data-portal-upage')) || 1;
        renderCustomerPortal();
        return;
      }
      const hpage = event.target.closest('[data-portal-hpage]');
      if (hpage) {
        PORTAL.historyPage = Number(hpage.getAttribute('data-portal-hpage')) || 1;
        renderCustomerPortal();
        return;
      }
      const go = event.target.closest('[data-portal-go]');
      if (go) {
        const contractId = go.getAttribute('data-portal-contract');
        if (contractId) {
          PORTAL.contract = contractId;
          PORTAL.upcomingPage = 1;
          PORTAL.historyPage = 1;
        }
        PORTAL.page = go.getAttribute('data-portal-go');
        PORTAL.menuId = '';
        renderCustomerPortal();
        return;
      }
      const menuBtn = event.target.closest('[data-portal-menu]');
      if (menuBtn) {
        const id = menuBtn.getAttribute('data-portal-menu');
        PORTAL.menuId = PORTAL.menuId === id ? '' : id;
        renderCustomerPortal();
        return;
      }
      const act = event.target.closest('[data-portal-act]');
      if (act) {
        const code = act.getAttribute('data-portal-act');
        const contract = PORTAL_CONTRACTS[act.getAttribute('data-portal-contract')] || portalContract();
        const focus = portalNextOpenCycle(contract);
        if (code === 'pause' || code === 'cancel') {
          PORTAL.confirm = { kind: code, contractId: contract.id };
          PORTAL.menuId = '';
          renderCustomerPortal();
          return;
        }
        if (code === 'resume') contract.paused = false;
        else if (code === 'skip' && focus && !focus.skipped) portalSetSkipped(contract, focus.index, true);
        else if (code === 'ship' && focus && !focus.skipped) portalShipCycle(contract, focus.index);
        PORTAL.menuId = '';
        portalActionNotice(code);
        renderCustomerPortal();
        return;
      }
      const buyerAct = event.target.closest('[data-portal-do]');
      if (buyerAct) {
        const kind = buyerAct.getAttribute('data-portal-do');
        const contract = portalContract();
        if (kind === 'edit-frequency' || kind === 'edit-address') {
          PORTAL.edit = kind === 'edit-frequency' ? 'frequency' : 'address';
          if (kind === 'edit-address') { PORTAL.addressDraft = null; PORTAL.addressErrors = null; }
          if (kind === 'edit-frequency') { PORTAL.frequencyDraft = null; PORTAL.frequencyError = ''; }
          renderCustomerPortal();
          return;
        }
        if (kind === 'close-edit' || kind === 'close-confirm') {
          PORTAL.edit = '';
          PORTAL.confirm = null;
          PORTAL.addressDraft = null;
          PORTAL.addressErrors = null;
          PORTAL.frequencyDraft = null;
          PORTAL.frequencyError = '';
          renderCustomerPortal();
          return;
        }
        if (kind === 'pause' || kind === 'cancel') {
          PORTAL.confirm = { kind: kind, contractId: contract.id };
          renderCustomerPortal();
          return;
        }
        if (kind === 'confirm-action') {
          portalApplyConfirm();
          renderCustomerPortal();
          return;
        }
        if (kind === 'save-frequency') {
          const countEl = preview.querySelector('[data-portal-field="every-count"]');
          const unitEl = preview.querySelector('[data-portal-field="every-unit"]');
          const raw = countEl ? countEl.value.trim() : '';
          const count = Number(raw);
          const unit = unitEl && unitEl.value === 'week' ? 'week' : 'month';
          if (!/^\d+$/.test(raw) || count < 1 || count > 365) {
            PORTAL.frequencyDraft = { count: raw, unit: unit };
            PORTAL.frequencyError = 'Enter a whole number from 1 to 365';
            renderCustomerPortal();
            return;
          }
          contract.interval = { count: count, unit: unit };
          contract.every = portalEveryLabel(count, unit);
          PORTAL.edit = '';
          PORTAL.frequencyDraft = null;
          PORTAL.frequencyError = '';
          portalNotice('Order frequency updated');
          renderCustomerPortal();
          return;
        }
        if (kind === 'save-address') {
          const draft = {};
          preview.querySelectorAll('[data-portal-field]').forEach(function (el) { draft[el.getAttribute('data-portal-field')] = el.value.trim(); });
          const required = { country: 'Select a country/region', firstName: 'Enter a first name', lastName: 'Enter a last name', address1: 'Enter an address', city: 'Enter a city', province: 'Select a state', zip: 'Enter a ZIP code' };
          const errors = {};
          Object.keys(required).forEach(function (key) { if (!draft[key]) errors[key] = required[key]; });
          if (Object.keys(errors).length) {
            PORTAL.addressDraft = draft;
            PORTAL.addressErrors = errors;
            renderCustomerPortal();
            return;
          }
          PORTAL.shippingAddress = draft;
          PORTAL.addressDraft = null;
          PORTAL.addressErrors = null;
          PORTAL.edit = '';
          portalNotice('Shipping address updated');
          renderCustomerPortal();
          return;
        }
        let cycle = Number(buyerAct.getAttribute('data-portal-cycle'));
        if ((kind === 'skip' || kind === 'unskip' || kind === 'ship') && !Number.isInteger(cycle)) {
          const open = portalNextOpenCycle(contract);
          cycle = open ? open.index : 0;
        }
        if (kind === 'resume') contract.paused = false;
        else if (kind === 'skip') portalSetSkipped(contract, cycle, true);
        else if (kind === 'unskip') portalSetSkipped(contract, cycle, false);
        else if (kind === 'ship') portalShipCycle(contract, cycle);
        portalActionNotice(kind);
        renderCustomerPortal();
        return;
      }
      if (PORTAL.menuId) { PORTAL.menuId = ''; renderCustomerPortal(); }
    };
    preview.onchange = function (event) {
      if (!event.target.matches('[data-portal-field="country"]')) return;
      const draft = {};
      preview.querySelectorAll('[data-portal-field]').forEach(function (el) {
        draft[el.getAttribute('data-portal-field')] = el.value.trim();
      });
      const states = portalGeoCountry(draft.country).states;
      if (!states.some(function (state) { return portalStateValue(state) === draft.province; })) {
        draft.province = states.length ? portalStateValue(states[0]) : '';
      }
      PORTAL.addressDraft = draft;
      PORTAL.addressErrors = null;
      renderCustomerPortal();
    };
    const host = preview.querySelector('.shop-acct');
    portalPlaceOverlay(preview);
    if (host && !host.dataset.portalOverlay) {
      host.dataset.portalOverlay = '1';
      host.addEventListener('scroll', function () { portalPlaceOverlay(preview); });
    }
  }
  function portalUi(en, zh) {
    return (window.I18N && window.I18N.lang === 'zh') ? zh : en;
  }
  function portalEditorUrl() {
    const store = typeof currentStore === 'function' ? currentStore() : null;
    const host = String((store && store.url) || 'lavender-labs.myshopify.com').replace(/^https?:\/\//i, '').replace(/\/$/, '');
    return 'https://' + host + '/admin/settings/checkout/editor?page=profile&context=apps';
  }
  function portalSurfaceHtml() {
    const on = PORTAL.shopifyAccount !== false;
    const hint = portalUi('Customers will not see subscriptions in their account until you add this page and click Save.', '买家在个人中心看到订阅之前，需要先在 Shopify 里加上这个页面，并点击 Save。');
    const step = on && !PORTAL.pageAdded
      ? '<div class="cp-add"><p>' + hint + '</p><button type="button" class="cp-add-btn" data-portal-add-page>' + portalUi('Add page in Shopify', '在 Shopify 中添加页面') + '</button></div>'
      : '';
    return '<section class="cp-place i18n-skip"><h2>' + portalUi('Where customers manage subscriptions', '顾客在哪里管理订阅') + '</h2><div class="cp-modes">' +
      '<label class="cp-mode' + (on ? ' on' : '') + '" data-portal-mode="shopify"><input type="checkbox" data-portal-surface="shopify"' + (on ? ' checked' : '') + '><span><b>' + portalUi('Shopify customer account', 'Shopify 个人中心') + '</b><em>' + portalUi('Customers manage these subscriptions inside their Shopify customer account.', '顾客在 Shopify 个人中心里管理这些订阅。') + '</em></span></label>' +
      '<div class="cp-mode is-later" aria-disabled="true"><input type="checkbox" disabled><span><b>' + portalUi('Custom page', '自定义页面') + '<i class="cp-later">' + portalUi('Later', '稍后推出') + '</i></b><em>' + portalUi('A page on your online store. Available in a later update.', '放在网店里的独立页面，后续版本再配置。') + '</em></span></div>' +
      '</div>' + step + '</section>';
  }
  function portalAddGuideHtml() {
    if (!PORTAL.addGuide) return '';
    return '<div class="cp-guide" data-portal-add-guide><button type="button" class="cp-guide-mask" data-portal-guide="close" aria-label="Close"></button><div class="cp-guide-card" role="dialog" aria-modal="true"><h3>' + portalUi('Add the Subscriptions page', '在 Shopify 中添加页面') + '</h3><p>' + portalUi('Click + next to Subscriptions, choose Add page to Accounts, then click Save in the top right.', '点 Subscriptions 旁边的 +，选择 Add page to Accounts，再点右上角的 Save。') + '</p><img class="cp-guide-shot" src="assets/portal/add-page-accounts-feishu.png?v=20261210-portal159" alt="' + portalUi('Add page to Accounts in the Shopify editor', '在 Shopify 编辑器里选择 Add page to Accounts') + '"><div class="cp-guide-actions"><button type="button" class="cp-guide-cancel" data-portal-guide="close">' + portalUi('Close', '关闭') + '</button><a class="cp-add-btn" data-portal-guide="open" href="' + portalEditorUrl() + '" target="_blank" rel="noopener">' + portalUi('Open Shopify editor', '打开 Shopify 编辑器') + '</a></div></div></div>';
  }
  function bindPortalGuide(scope) {
    let node = scope.querySelector('[data-portal-add-guide]');
    const html = portalAddGuideHtml();
    if (!html) {
      if (node) node.remove();
      return;
    }
    if (node) node.outerHTML = html;
    else scope.insertAdjacentHTML('beforeend', html);
    node = scope.querySelector('[data-portal-add-guide]');
    if (!node) return;
    node.querySelectorAll('[data-portal-guide="close"]').forEach(function (el) {
      el.onclick = function (event) {
        event.preventDefault();
        PORTAL.addGuide = false;
        renderCustomerPortal();
      };
    });
    const open = node.querySelector('[data-portal-guide="open"]');
    if (open) open.onclick = function () {
      PORTAL.pageAdded = true;
      PORTAL.addGuide = false;
      renderCustomerPortal();
    };
  }
  function bindPortalSurface(scope) {
    const surface = scope.querySelector('[data-portal-surface="shopify"]');
    if (surface) surface.onchange = function () { PORTAL.shopifyAccount = surface.checked; renderCustomerPortal(); };
    const add = scope.querySelector('[data-portal-add-page]');
    if (add) add.onclick = function () { PORTAL.addGuide = true; renderCustomerPortal(); };
    bindPortalGuide(scope);
  }
  function renderCustomerPortal() {
    const portalZh = {
      'Subscription list': '订阅列表',
      'Subscription detail': '订阅详情',
      'Upcoming orders': '即将下单',
      'Order history': '订单历史'
    };
    const tabs = PORTAL_PAGES.map(function (page) {
      const label = (window.I18N && window.I18N.lang === 'zh') ? portalZh[page.label] : page.label;
      return '<button type="button" class="cp-tab i18n-skip' + (PORTAL.page === page.id ? ' on' : '') + '" data-portal-page="' + page.id + '">' + label + '</button>';
    }).join('');
    const flags = (PORTAL_FLAGS[PORTAL.page] || []).map(function (flag) {
      return '<label class="cp-flag"><input type="checkbox" data-portal-flag="' + flag.key + '"' + (portalOn(flag.key) ? ' checked' : '') + '><span>' + flag.label + '</span></label>';
    }).join('');
    ensurePortalStyle(
      '.cp-tabs{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.cp-tab{display:inline-flex;align-items:center;justify-content:center;height:32px;padding:0 12px;border:1px solid var(--ctl);border-radius:999px;background:#fff;cursor:pointer;line-height:1;font-size:13px}' +
      '.cp-tab.on{background:var(--brand);border-color:var(--brand);color:#fff}' +
      '.cp-layout{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:16px;align-items:start}' +
      '.cp-side{background:#fff;border:1px solid var(--hair);border-radius:12px;padding:16px}' +
      '.cp-side h2{margin:0 0 12px}.cp-flag{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--hair);font-size:13px}' +
      '.cp-device{display:inline-flex;gap:2px;padding:3px;border:1px solid var(--ctl);border-radius:999px;background:#fff}' +
      '.cp-preview-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}' +
      '.cp-device button{height:28px;padding:0 12px;border:0;border-radius:999px;background:transparent;cursor:pointer}' +
      '.cp-device button.on{background:var(--brand);color:#fff}' +
      '.cp-place{margin:0 0 16px;padding:14px 16px;background:#fff;border:1px solid var(--hair);border-radius:12px}' +
      '.cp-place h2{margin:0 0 10px;font-size:14px;font-weight:650}' +
      '.cp-modes{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
      '.cp-mode{display:flex;gap:10px;align-items:flex-start;margin:0;padding:12px;border:1px solid var(--ctl);border-radius:10px;background:#fff;cursor:pointer}' +
      '.cp-mode input{margin-top:2px;flex:none}' +
      '.cp-mode b{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:650}' +
      '.cp-mode em{display:block;margin-top:4px;font-style:normal;font-size:12px;line-height:1.45;color:#6d7175}' +
      '.cp-mode.on{border-color:var(--brand);box-shadow:inset 0 0 0 1px var(--brand)}' +
      '.cp-mode.is-later{cursor:default;background:#fafafa}.cp-add{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:8px;padding:12px;border:1px solid var(--hair);border-radius:10px;background:#fafafa}.cp-add p{margin:0;flex:1;min-width:0;font-size:12px;line-height:1.45;color:#6d7175}.cp-add-btn{display:inline-flex;align-items:center;flex:none;height:32px;padding:0 12px;border:0;border-radius:8px;background:#005bd3;color:#fff;font:inherit;font-size:13px;font-weight:550;text-decoration:none;white-space:nowrap;cursor:pointer}.cp-add-btn:hover{background:#004eb8}.cp-guide{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:24px}.cp-guide-mask{position:absolute;inset:0;border:0;background:rgba(26,26,26,.45);padding:0;cursor:pointer}.cp-guide-card{position:relative;z-index:1;width:min(1000px,calc(100vw - 48px));max-height:100%;overflow:auto;background:#fff;border-radius:12px;padding:20px;box-shadow:0 16px 40px rgba(0,0,0,.18)}.cp-guide-card h3{margin:0;font-size:16px}.cp-guide-card>p{margin:6px 0 12px;color:#6d7175;font-size:13px;line-height:1.45}.cp-guide-shot{display:block;width:100%;height:auto;border:1px solid #e3e3e3;border-radius:10px}.cp-guide-steps{display:grid;grid-template-columns:minmax(0,1fr) 28px minmax(0,1fr);gap:8px;align-items:stretch}.cp-guide-step>b{display:flex;align-items:center;gap:8px;font-size:13px}.cp-guide-step>b>i{width:20px;height:20px;border-radius:50%;background:#005bd3;color:#fff;display:inline-grid;place-items:center;font-style:normal;font-size:12px;font-weight:700}.cp-guide-step>em{display:block;margin:4px 0 8px;font-style:normal;color:#6d7175;font-size:12px;line-height:1.45}.cp-guide-arrow{display:flex;align-items:center;justify-content:center;color:#8c9196;font-size:22px}.cp-mock{border:1px solid #e3e3e3;border-radius:10px;overflow:hidden;background:#fff}.cp-mock-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-bottom:1px solid #e3e3e3;font-size:11px;color:#6d7175}.cp-mock-save{height:22px;padding:0 8px;border-radius:6px;background:#005bd3;color:#fff;font-size:11px;font-weight:700;line-height:22px}.cp-mock-save.is-idle{background:#e3e3e3;color:#8c9196}.cp-mock-main b.on{color:#005bd3}.cp-mock-apps{padding:12px;background:#fff}.cp-app-row{display:flex;align-items:center;justify-content:space-between;height:32px;padding:0 8px;border:1px solid #e3e3e3;border-radius:8px;font-size:12px}.cp-app-row i{width:18px;height:18px;border-radius:50%;background:#eef4ff;color:#005bd3;display:grid;place-items:center;font-style:normal;font-weight:700}.cp-popover{width:148px;margin:8px 0 0 12px;padding:8px;border:1px solid #e3e3e3;border-radius:8px;background:#fff;box-shadow:0 8px 20px rgba(0,0,0,.08)}.cp-popover b{display:block;margin-bottom:6px;font-size:11px;color:#6d7175}.cp-popover span{display:flex;align-items:center;height:28px;padding:0 8px;border-radius:6px;background:#eef4ff;color:#005bd3;font-size:12px;font-weight:650;box-shadow:inset 0 0 0 1px #005bd3}.cp-mock-body{display:grid;grid-template-columns:132px minmax(0,1fr);min-height:96px}.cp-mock-side{padding:8px;border-right:1px solid #eee;font-size:11px}.cp-mock-side i{display:block;margin-bottom:4px;padding:4px 6px;border-radius:6px;font-style:normal}.cp-mock-side i.on{background:#eef4ff;color:#005bd3;font-weight:650}.cp-mock-main{padding:10px;font-size:12px}.cp-mock-main div{margin-top:4px;color:#6d7175}.cp-mock-list{display:grid;gap:6px;padding:12px}.cp-mock-list span{display:flex;align-items:center;height:28px;padding:0 8px;border-radius:6px;background:#f6f6f7;font-size:12px}.cp-mock-list span.on{background:#eef4ff;color:#005bd3;font-weight:650;box-shadow:inset 0 0 0 1px #005bd3}.cp-guide-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}.cp-guide-cancel{height:32px;padding:0 12px;border:1px solid #d9d9d9;border-radius:8px;background:#fff;font:inherit;font-size:13px;cursor:pointer}.cp-later{display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:999px;background:#f1f1f1;color:#616161;font-size:11px;font-weight:650;font-style:normal}' +
      '.ap{color:#1a1a1a;font-size:14px}.shop-acct{position:relative;background:#fff;border:1px solid var(--hair);border-radius:12px;padding:22px 24px 28px}' +
      '.shop-acct-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:28px}.shop-acct-top b{font-size:15px}.shop-acct-top i{width:32px;height:32px;border-radius:50%;background:#efe8fb;color:#5c4d86;display:grid;place-items:center;font-style:normal;font-weight:700}' +
      '.shop-acct.is-desktop .shop-acct-body{display:grid;grid-template-columns:168px minmax(0,1fr);gap:36px;align-items:start}' +
      '.shop-acct.is-desktop nav{display:flex;flex-direction:column;gap:16px;font-size:14px;line-height:1.35}' +
      '.shop-acct nav .on{font-weight:750}' +
      '.ap-narrow{max-width:640px}' +
      '.shop-acct.is-mobile{width:390px;max-height:780px;margin:0 auto;overflow:auto;border:8px solid #1a1a1a;border-radius:32px;padding:14px 14px 24px;box-shadow:0 16px 40px rgba(0,0,0,.12);scrollbar-width:none}' +
      '.shop-acct.is-mobile::-webkit-scrollbar{width:0;height:0;display:none}.shop-acct.is-mobile::-webkit-scrollbar-button{display:none;width:0;height:0}' +
      '.shop-acct.is-mobile .shop-acct-top{margin-bottom:14px}' +
      '.shop-acct.is-mobile .shop-acct-body{display:block}' +
      '.shop-acct.is-mobile nav{display:flex;gap:16px;overflow:auto;margin:0 0 16px;padding-bottom:8px;border-bottom:1px solid #eee;font-size:14px;white-space:nowrap}' +
      '.shop-acct.is-mobile .ap-narrow{max-width:none}' +
      '.shop-acct.is-mobile .as-list-top{flex-direction:row;align-items:flex-start;gap:10px;margin-bottom:4px}.shop-acct.is-mobile .as-list-photo{width:64px;height:64px;padding:0}' +
      '.shop-acct.is-mobile .ap-card{padding:12px}.shop-acct.is-mobile .ap-meta{grid-template-columns:1fr;gap:8px;padding-top:6px}.shop-acct.is-mobile .as-date{align-items:center}.shop-acct.is-mobile .as-date span{line-height:1.35}' +
      '.shop-acct.is-mobile .ap-card-actions{flex-wrap:wrap}.shop-acct.is-mobile .ap-card-actions .ap-primary{flex:1;min-width:140px}' +
      '.shop-acct.is-mobile .ap-head{flex-direction:column;align-items:stretch;gap:12px}.shop-acct.is-mobile .ap-head-title{width:100%;justify-content:space-between;flex-wrap:nowrap;align-items:center}.shop-acct.is-mobile .ap-back{min-width:0}.shop-acct.is-mobile .ap-status-mobile{display:inline-flex}.shop-acct.is-mobile .ap-tabbar>.as-status{display:none}.shop-acct.is-mobile .ap-head-actions,.shop-acct.is-mobile .as-cycle-actions{flex-wrap:wrap;justify-content:flex-start}.shop-acct.is-mobile .ap-tabbar{display:block}.shop-acct.is-mobile .ap-tabbar .ap-tabs{width:100%;flex-wrap:nowrap;gap:16px;overflow-x:auto;scrollbar-width:none}.shop-acct.is-mobile .ap-tabbar .ap-tabs::-webkit-scrollbar{display:none}.shop-acct.is-mobile .ap-side-actions,.shop-acct.is-mobile .as-cycle-links{justify-content:flex-start}' +
      '.shop-acct.is-mobile .as-cycle-top,.shop-acct.is-mobile .as-prod-top{flex-direction:column;align-items:stretch}.shop-acct.is-mobile .as-cycle-top:has(.as-queued){flex-direction:row;align-items:center;flex-wrap:nowrap;justify-content:space-between}.shop-acct.is-mobile .as-prices{text-align:left}.shop-acct.is-mobile .ap-page h2{font-size:20px}' +
      '.ap-page h2{margin:0 0 16px;font-size:24px;font-weight:700;letter-spacing:-.02em;color:#1a1a1a}.ap-page>p{margin:4px 0 14px;color:#616161}' +
      '.ap-grid{display:grid;grid-template-columns:1fr;gap:16px;align-items:start}' +
      '.ap-card,.ap-order,.ap-side-card{position:relative;background:#fff;border:1px solid #e3e3e3;border-radius:12px;padding:14px;box-shadow:0 1px 0 rgba(0,0,0,.02)}' +
      '.ap-order{margin-bottom:12px}.ap-badge{position:absolute;top:12px;right:12px;z-index:3;border-radius:99px;padding:3px 8px;font-size:12px;font-weight:650}' +
      '.ap-badge.ok{background:#e8f7ee;color:#0c7a43}.ap-badge.wait{background:#fff4d6;color:#8a6116}' +
      '.ap-order .ap-badge,.ap-up .ap-badge{position:static}.ap-shot{display:block;width:100%;height:auto;aspect-ratio:1/1;object-fit:cover;border-radius:10px}.ap-card>.ap-shot{margin-bottom:10px}' +
      '.ap-line .ap-shot,.ap-mini .ap-shot,.ap-shot.is-thumb{width:48px;height:48px;aspect-ratio:1/1;border-radius:8px;flex:none}' +
      '.ap-mini>div,.ap-line>div:nth-child(2){flex:1;min-width:0}' +
      '.ap-kicker{font-size:12px;color:#6d7175;margin-bottom:2px}.ap-up{background:#fff;border:1px solid #e3e3e3;border-radius:12px;padding:16px;margin-bottom:12px}' +
      '.ap-up-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px}.ap-up-date{font-size:15px;font-weight:650}' +
      '.ap-up-actions{display:flex;gap:8px;align-items:center;margin-top:4px}.ap-up-actions .ap-primary{min-width:180px}' +
      '.ap-text{height:40px;border:0;background:transparent;color:#005bd3;padding:0 8px}' +
      '.ap-id{color:#6d7175;font-size:12px;margin-top:2px}.ap-card h3,.ap-line b{margin:2px 0 8px;font-size:15px}' +
      '.ap-meta,.ap-money{display:grid;gap:6px;padding:10px 0;border-top:1px solid #eee;font-size:12px}.ap-totals{display:grid;gap:6px;padding:11px 0;border-top:1px solid #eee;font-size:12px}.as-cycle .ap-totals{margin-bottom:-14px;padding:14px 0;border-top:0}.as-cycle:has(+ .ap-pager){margin-bottom:0}.ap-pager{display:flex;justify-content:flex-end;align-items:center;gap:8px;margin-top:28px}.ap-page-gap{min-width:16px;text-align:center;color:#8c9196}.ap-page-btn{min-width:36px;height:36px;padding:0 10px;border:1px solid #d9d9d9;border-radius:8px;background:#fff;color:#1a1a1a;font-size:14px;font-weight:550;line-height:34px}.ap-page-btn.on{background:#005bd3;border-color:#005bd3;color:#fff}.ap-page-btn.is-off{color:#8c9196}.ap-meta{grid-template-columns:1fr 1fr}' +
      '.ap-meta em,.ap-money span,.ap-totals span,.ap-kv span{display:block;color:#6d7175;font-style:normal}.ap-money div,.ap-totals div{display:flex;justify-content:space-between}' +
      '.ap-card-actions{display:flex;gap:8px;align-items:center;justify-content:flex-end}.ap-card-actions .ap-primary{flex:none;width:auto}' +
      '.ap button{font:inherit;cursor:pointer}.ap-primary{height:40px;border:0;border-radius:8px;background:#005bd3;color:#fff;padding:0 16px;font-size:14px;font-weight:550}.ap-primary:hover{background:#004eb8}.ap-primary:active{background:#004299}' +
      '.ap-primary.sm,.ap-outline.sm{height:32px;padding:0 12px}.ap-side-actions{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin-top:12px}' +
      '.ap-outline,.ap-ghost{height:40px;border:1px solid #d9d9d9;border-radius:8px;background:#fff;color:#005bd3;padding:0 16px;font-size:14px;font-weight:550}' +
      '.ap-outline:hover,.ap-ghost:hover{background:#f1f2f3}.ap-outline:active,.ap-ghost:active,.ap-ghost.on{background:#e8eaed}' +
      '.ap-ghost{background:#f6f6f7}.ap-more{position:relative}.ap-more>button{display:inline-flex;align-items:center;gap:6px}.ap-caret{width:12px;height:12px;flex:none}.ap-menu{position:absolute;right:0;top:calc(100% + 8px);z-index:6;width:220px;background:#fff;border:1px solid #e3e3e3;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.12);padding:8px}' +
      '.ap-menu button{display:block;width:100%;text-align:left;border:0;background:transparent;padding:10px 12px;border-radius:8px;cursor:pointer;line-height:20px}.ap-menu button:hover{background:#f6f6f7}.ap-menu .danger{color:#d72c0d}' +
      '.ap-head,.ap-block-h,.ap-order-top,.ap-mini,.ap-line{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}.ap-head-title{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}' +
      '.ap-subhead{display:flex;flex-direction:column;gap:12px;margin:0 0 16px}.ap-head{align-items:center;min-height:32px;flex-wrap:nowrap;width:100%}' +
      '.ap-back{border:0;background:transparent;padding:0;color:#1a1a1a;font-size:20px;font-weight:700;text-align:left;line-height:32px;letter-spacing:-.02em}.ap-back:hover{opacity:.7}' +
      '.ap-head-actions,.ap-tabs{display:flex;align-items:center;margin:0}.ap-head-actions{gap:8px}.ap-head-actions.is-idle{visibility:hidden;pointer-events:none}' +
      '.ap-head-actions .ap-outline{height:40px;box-sizing:border-box;padding:0 16px;border:1px solid #d9d9d9;border-radius:8px;background:#fff;font-size:14px;font-weight:550;line-height:38px;color:#005bd3;white-space:nowrap;transition:background .15s,color .15s,border-color .15s}.ap-head-actions .ap-outline:hover{background:#f1f2f3;border-color:#c9cccf;color:#004eb8}.ap-head-actions .ap-outline:active{background:#e8eaed;border-color:#c9cccf;color:#004299}' +
      '.ap-tabbar{display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid #e3e3e3}.ap-tabs{gap:20px;border-bottom:0;min-width:0}.ap-status-mobile{display:none}' +
      '.ap-tabs button{height:36px;margin:0 0 -1px;padding:0;border:0;border-bottom:2px solid transparent;border-radius:0;background:transparent;font-size:14px;font-weight:550;line-height:34px;color:#616161;white-space:nowrap}' +
      '.ap-tabs button:hover{background:transparent;color:#1a1a1a}' +
      '.ap-tabs .on,.ap-tabs .on:hover{background:transparent;color:#1a1a1a;border-bottom-color:#1a1a1a}' +
      '.as-list-top{display:flex;gap:14px;align-items:flex-start;margin-bottom:12px}.as-list-photo{width:72px;height:72px;flex:none;box-sizing:border-box;padding:0;border:0;border-radius:8px;background:transparent;overflow:hidden}.as-list-photo .ap-shot{width:100%;height:100%;aspect-ratio:1/1;border-radius:8px}.as-list-main{flex:1;min-width:0}.as-list-title{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}.as-list-title h3{margin:0}.as-list .ap-meta{border-top:0;padding-top:8px}.as-date{display:flex;align-items:flex-start;gap:4px;font-weight:650}.as-cal{width:16px;height:16px;flex:none;margin-top:1px;color:#6d7175}' +
      '.as-status,.as-queued{display:inline-flex;align-items:center;flex:none;background:#f1f1f1;color:#1a1a1a;border:0;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:600;line-height:20px}.as-status i{display:none}.as-status.ok{background:#5c5f62;color:#fff}.as-status.wait{background:#f1f1f1;color:#1a1a1a}.as-queued.wait{background:#5c5f62;color:#fff}.as-status.off{background:#fde2e1;color:#8e1f0b}.as-status.is-idle{visibility:hidden}.ap-head-title .ap-status-mobile{display:none}.shop-acct.is-mobile .ap-head-title .ap-status-mobile{display:inline-flex}' +
      '.as-sub .ap-back{font-size:16px}.as-panel{border:1px solid #e3e3e3;border-radius:12px;padding:14px 14px 0;background:#fff}.as-h{margin:8px 0 12px;font-size:20px}' +
      '.as-prod{display:flex;gap:10px;padding:0 0 8px;border-top:0}.as-prod-main{flex:1;min-width:0}.as-prod-top{display:flex;justify-content:space-between;gap:12px}.as-prices{text-align:right}.as-prices s{display:block;color:#8c9196;font-weight:500}.as-var{color:#6d7175;font-size:12px;margin-top:2px}' +
      '.as-thumb{position:relative;width:48px;height:48px;aspect-ratio:1/1;flex:none}.as-thumb .ap-shot{width:48px;height:48px;aspect-ratio:1/1}.as-thumb>span{position:absolute;top:-6px;left:-6px;width:16px;height:16px;border-radius:50%;background:#202223;color:#fff;font-size:10px;display:grid;place-items:center}' +
      '.as-chip{display:inline-block;margin-top:6px;background:#6d7175;color:#fff;border-radius:6px;padding:2px 8px;font-size:12px}' +
      '.as-link{border:0;background:transparent;color:#005bd3;padding:0;font:inherit;font-size:14px;font-weight:550;cursor:default}.as-link.is-idle{visibility:hidden}.ap-links .danger{color:#8e1f0b}' +
      '.as-when b{display:block}.as-skipped-row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 12px;padding:0 0 12px;border-bottom:1px solid #eee}.as-skipped-row .as-when{min-width:0}.as-skipped-row .ap-outline{height:32px;padding:0 12px}.shop-acct.is-mobile .as-skipped-row{justify-content:flex-start;flex-wrap:wrap}.as-when div,.as-subline{color:#6d7175;font-size:12px;margin-top:8px}.as-sub .ap-block-h{margin-bottom:8px}.as-kv{display:flex;gap:16px;margin-top:4px}.as-kv span{width:72px;color:#6d7175}' +
      '.as-cycle{border:1px solid #e3e3e3;border-radius:12px;padding:14px;margin-bottom:12px;background:#fff}.as-cycle-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.as-cycle-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:flex-end}.as-cycle-links{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin-top:4px}.as-cycle:has(.as-cycle-links) .ap-totals{margin-bottom:0}' +
      '.as-box{margin-top:10px;border:1px solid #e3e3e3;border-radius:12px;padding:8px 12px;background:#fff}.as-item{display:flex;gap:10px;padding:8px 0}.as-item+.as-item{border-top:1px solid #f1f1f1}.as-item b{display:block}.as-item div div{color:#6d7175;font-size:12px}' +
      '.as-loyalty{margin-top:8px}.as-oid{color:#6d7175;font-size:13px}.as-history-date{display:flex;align-items:center;justify-content:space-between;gap:12px}.as-history-date b{min-width:0}.as-total{margin-top:10px;font-weight:400}.as-total + .as-cycle-links{margin-top:10px}.as-dim{color:#8c9196}' +
      '.ap-split{display:grid;grid-template-columns:1fr;gap:14px;align-items:start}' +
      '.ap-card-actions,.as-cycle-top,.as-prod-top{flex-wrap:wrap}.ap-tabs{flex-wrap:wrap}' +
      '.ap-line{background:#fff;border:1px solid #eee;border-radius:10px;padding:10px;margin-bottom:8px}.ap-line-price{text-align:right;min-width:72px;font-weight:700}.ap-line-price span{display:block;margin-top:4px;color:#6d7175;font-weight:500}' +
      '.ap-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}.ap-links button,.ap-icon{border:0;background:transparent;color:#005bd3;padding:0;font:inherit;font-size:14px;font-weight:550}.ap-icon:hover{color:#004eb8}.ap-dialog{position:absolute;left:0;right:0;top:0;z-index:8;display:flex;align-items:center;justify-content:center;padding:16px}.ap-dialog-mask{position:absolute;inset:0;border:0;background:rgba(26,26,26,.45);padding:0}.ap-dialog-card{position:relative;z-index:1;width:min(380px,calc(100% - 32px));max-height:100%;overflow:auto;background:#fff;border-radius:12px;padding:16px 16px 14px;box-shadow:0 16px 40px rgba(0,0,0,.18)}.ap-dialog-card.is-address{width:min(480px,calc(100% - 32px))}.shop-acct.is-mobile .ap-dialog:has(.is-address){align-items:flex-end;justify-content:stretch;padding:0}.shop-acct.is-mobile .ap-dialog-card.is-address{width:100%;max-width:none;max-height:92%;border-radius:16px 16px 0 0;box-shadow:0 -8px 24px rgba(0,0,0,.12);padding-bottom:32px}.ap-dialog-card>b{display:block;font-size:16px}.ap-dialog-card p{margin:8px 0 0;color:#616161;font-size:14px;font-weight:400;line-height:1.5}.ap-address{margin-top:4px}.ap-field{display:block;margin-top:12px}.ap-field>span{display:block;margin-bottom:4px;font-size:13px;font-weight:550;line-height:1.3}.ap-field>em{display:block;margin-top:4px;color:#8e1f0b;font-size:12px;font-style:normal;line-height:1.4}.ap-field-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}.ap-field-row .ap-field{margin-top:12px}.ap-choice{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:14px;cursor:pointer}.ap-freq{display:flex;gap:8px}.ap-freq .ap-dialog-input{width:auto}.ap-freq input{width:88px;flex:none}.ap-freq select{flex:1;min-width:0}.ap-dialog-input{display:block;width:100%;box-sizing:border-box;height:40px;border:1px solid #8a8a8a;border-radius:8px;background:#fff;padding:0 12px;font:inherit;font-size:14px;color:#1a1a1a}.ap-dialog-input.is-error{border-color:#8e1f0b}.ap-dialog-card .ap-side-actions,.shop-acct.is-mobile .ap-dialog-card .ap-side-actions{justify-content:flex-end}.shop-acct.is-mobile .ap-dialog:has(.is-confirm){padding:12px}.shop-acct.is-mobile .ap-dialog-card.is-confirm{width:100%;max-width:none}.shop-acct.is-mobile .ap-dialog-card.is-confirm .ap-side-actions{flex-wrap:nowrap}.shop-acct.is-mobile .ap-dialog-card.is-confirm .ap-side-actions button{padding:0 12px;white-space:nowrap}.ap-primary.ap-critical{background:#c70a24}.ap-primary.ap-critical:hover{background:#a30d1e}.ap-primary.ap-critical:active{background:#8d0716}.ap-banner{display:flex;align-items:flex-start;gap:8px;margin:0 0 16px;padding:10px 12px;background:#cdfee1;border-radius:8px;color:#0c5132;font-size:13px;line-height:1.45}.ap-banner i{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;margin-top:1px;border-radius:50%;background:#29845a;color:#fff;font-style:normal;font-size:11px;font-weight:700;flex:none}' +
      '.ap-note{margin-top:6px;background:#f1f2f3;border-radius:6px;padding:4px 8px;font-size:12px;color:#6d7175}' +
      '.ap-side-card{margin-bottom:10px}.ap-muted{color:#6d7175;line-height:1.45}.ap-kv{margin-top:10px;padding-top:10px;border-top:1px solid #eee}' +
      '.ap-field{margin:8px 0;border:1px solid #c9cccf;border-radius:8px;padding:8px;color:#8c9196}.ap-dialog-card .ap-field{margin-top:12px;border:0;border-radius:0;padding:0;color:inherit}.ap-totals.slim{border-top:1px solid #eee;margin-top:8px}' +
      '@media(max-width:960px){.cp-layout{grid-template-columns:1fr}.cp-guide-steps{grid-template-columns:1fr}.cp-guide-arrow{height:24px;transform:rotate(90deg)}}'
    );
    const shell = root.querySelector('[data-portal-shell]');
    if (shell) {
      const scroller = portalScroller();
      const y = scroller ? scroller.scrollTop : 0;
      shell.setAttribute('data-page', PORTAL.page);
      root.querySelectorAll('[data-portal-page]').forEach(function (button) {
        button.classList.toggle('on', button.getAttribute('data-portal-page') === PORTAL.page);
      });
      shell.querySelectorAll('[data-portal-device]').forEach(function (button) {
        button.classList.toggle('on', button.getAttribute('data-portal-device') === PORTAL.device);
      });
      const side = shell.querySelector('.cp-side');
      if (side) {
        side.innerHTML = '<h2 class="card-title">Customer actions</h2>' + flags;
        side.querySelectorAll('[data-portal-flag]').forEach(function (input) {
          input.onchange = function () { PORTAL[input.getAttribute('data-portal-flag')] = input.checked; renderCustomerPortal(); };
        });
      }
      shell.classList.remove('is-off');
      const place = root.querySelector('.cp-place');
      if (place) {
        place.outerHTML = portalSurfaceHtml();
        bindPortalSurface(root);
      }
      const tabs = root.querySelector('.cp-tabs');
      if (tabs) tabs.hidden = false;
      const slot = shell.querySelector('[data-portal-preview]');
      if (slot) slot.innerHTML = portalPreview();
      bindPortalPreview(slot && slot.querySelector('.ap'));
      if (window.UI && window.UI.setUnsavedBar) window.UI.setUnsavedBar(root, portalDirty());
      if (scroller) scroller.scrollTop = y;
      return;
    }
    const scroller = portalScroller();
    const y = scroller ? scroller.scrollTop : 0;
    root.innerHTML = (window.UI && window.UI.unsavedBar ? window.UI.unsavedBar({ show: false }) : '') +
      '<div class="flex items-center justify-between mb-4" style="gap:12px"><div><h1 class="page-title">Customer portal</h1>' +
      '<div class="muted" style="font-size:13px;margin-top:3px;line-height:1.5;max-width:720px">' + portalUi('Choose where customers manage their subscriptions.', '选择顾客管理订阅的位置。') + '</div></div></div>' +
      portalSurfaceHtml() +
      '<div class="cp-layout" data-portal-shell data-page="' + PORTAL.page + '"><div><div class="cp-preview-bar"><div class="cp-device i18n-skip">' +
      '<button type="button" data-portal-device="desktop"' + (PORTAL.device === 'desktop' ? ' class="on"' : '') + '>' + ((window.I18N && window.I18N.lang === 'zh') ? '桌面' : 'Desktop') + '</button>' +
      '<button type="button" data-portal-device="mobile"' + (PORTAL.device === 'mobile' ? ' class="on"' : '') + '>' + ((window.I18N && window.I18N.lang === 'zh') ? '手机' : 'Mobile') + '</button>' +
      '</div><div class="cp-tabs">' + tabs + '</div></div><div data-portal-preview>' + portalPreview() + '</div></div><aside class="cp-side"><h2 class="card-title">Customer actions</h2>' + flags + '</aside></div>';
    root.querySelectorAll('[data-portal-page]').forEach(function (button) {
      button.onclick = function () { PORTAL.page = button.getAttribute('data-portal-page'); renderCustomerPortal(); };
    });
    root.querySelectorAll('[data-portal-device]').forEach(function (button) {
      button.onclick = function () { PORTAL.device = button.getAttribute('data-portal-device'); renderCustomerPortal(); };
    });
    bindPortalPreview(root.querySelector('.ap'));
    root.querySelectorAll('[data-portal-flag]').forEach(function (input) {
      input.onchange = function () { PORTAL[input.getAttribute('data-portal-flag')] = input.checked; renderCustomerPortal(); };
    });
    bindPortalSurface(root);
    const saveBar = root.querySelector('[data-act="save-bar"]');
    if (saveBar) saveBar.onclick = function () { PORTAL_ORIGIN = portalSnapshot(); toast('Saved'); renderCustomerPortal(); };
    const discard = root.querySelector('[data-act="discard"]');
    if (discard) discard.onclick = function () {
      const saved = JSON.parse(PORTAL_ORIGIN);
      Object.keys(saved).forEach(function (key) { PORTAL[key] = saved[key]; });
      renderCustomerPortal();
    };
    if (window.UI && window.UI.setUnsavedBar) window.UI.setUnsavedBar(root, portalDirty());
    if (scroller) scroller.scrollTop = y;
  }

  function renderSubscriptions() {
    const parts = subscriptionRouteParts();
    if (parts[0] === 'portal') return renderCustomerPortal();
    if (parts[0] === 'contracts') {
      if (parts[1]) return renderContractDetail(parts[1]);
      return renderContractList();
    }
    if (parts[0] === 'new' || parts[0] === 'create') return renderSubscriptionEditor(null);
    if (parts[0] === 'edit' && parts[1]) {
      const plan = planByKey(parts[1]);
      if (!plan || !isLocalPlan(plan)) { toast('This subscription was not found'); location.hash = '#/subscriptions'; return; }
      return renderSubscriptionEditor(plan);
    }
    renderSubscriptionList();
  }

  let SUB_CT = { tab: 'all', kw: '', kwApplied: '', kwType: 'customer', page: 1, size: 20 };
  const SUB_CT_FIELDS = [
    { value: 'customer', label: 'Customer', placeholder: 'Search customer' },
    { value: 'email', label: 'Email', placeholder: 'Search email' },
    { value: 'plan', label: 'Subscription', placeholder: 'Search subscription' },
    { value: 'id', label: 'Contract ID', placeholder: 'Search contract ID' },
  ];
  const SUB_CT_TABS = [
    { k: 'all', label: 'All' },
    { k: 'active', label: 'Active' },
    { k: 'unpaid', label: 'Past due' },
    { k: 'cancelled', label: 'Cancelled' },
  ];
  function contractList() { return subscriptionState().contracts || []; }
  function contractById(id) {
    const k = decodeURIComponent(String(id || ''));
    return contractList().find((c) => String(c.id) === k || String(c.subscriptionId) === k) || null;
  }
  function contractStatusMeta(status) {
    if (status === 'active') return { label: 'Active', cls: 'pill-green' };
    if (status === 'unpaid') return { label: 'Past due', cls: 'pill-red' };
    return { label: 'Cancelled', cls: 'pill-gray' };
  }
  function contractPill(status) {
    const m = contractStatusMeta(status);
    return '<span class="pill ' + m.cls + '">' + m.label + '</span>';
  }
  function contractMoney(n) {
    return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function contractDate(s) {
    if (!s) return '—';
    const d = new Date(String(s).slice(0, 10) + 'T00:00:00');
    if (isNaN(d.getTime())) return esc(s);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  function contractGateway(id) {
    return ({ stripe: 'Stripe', airwallex: 'Airwallex', paypal: 'PayPal' })[id] || id || '—';
  }
  function contractRow(k, v) {
    return '<div class="flex items-center justify-between" style="padding:7px 0;border-bottom:1px solid var(--hair);font-size:13.5px"><span class="muted">' + k + '</span><span style="color:var(--ink);font-weight:500;text-align:right">' + v + '</span></div>';
  }
  function contractCard(title, inner) {
    return '<div class="panel card-pad mb-4"><div class="mb-3"><div class="card-title">' + title + '</div></div>' + inner + '</div>';
  }
  function addContractCycle(dateStr, every, unit, n) {
    if (!dateStr) return '';
    const d = new Date(String(dateStr).slice(0, 10) + 'T00:00:00');
    const step = (every || 1) * n;
    if (unit === 'week') d.setDate(d.getDate() + 7 * step);
    else if (unit === 'year') d.setFullYear(d.getFullYear() + step);
    else d.setMonth(d.getMonth() + step);
    const p2 = (x) => (String(x).length < 2 ? '0' + x : String(x));
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  }
  function orderHref(id) { return id ? '#/orders/' + encodeURIComponent(id) : ''; }
  function planHref(key) { return key ? '#/subscriptions/edit/' + encodeURIComponent(key) : ''; }

  function renderContractList() {
    const field = SUB_CT_FIELDS.find((f) => f.value === SUB_CT.kwType) || SUB_CT_FIELDS[0];
    const kwOpts = SUB_CT_FIELDS.map((f) => '<option value="' + f.value + '"' + (f.value === SUB_CT.kwType ? ' selected' : '') + '>' + f.label + '</option>').join('');
    let rows = contractList().slice();
    if (SUB_CT.tab !== 'all') rows = rows.filter((c) => c.status === SUB_CT.tab);
    if (SUB_CT.kwApplied) {
      const q = SUB_CT.kwApplied.toLowerCase();
      rows = rows.filter((c) => {
        if (SUB_CT.kwType === 'email') return String(c.email || '').toLowerCase().indexOf(q) >= 0;
        if (SUB_CT.kwType === 'plan') return String(c.plan || '').toLowerCase().indexOf(q) >= 0 || String(c.product || '').toLowerCase().indexOf(q) >= 0;
        if (SUB_CT.kwType === 'id') return String(c.id || '').toLowerCase().indexOf(q) >= 0 || String(c.subscriptionId || '').indexOf(q) >= 0;
        return String(c.customer || '').toLowerCase().indexOf(q) >= 0;
      });
    }
    sortByCreatedDesc(rows, (c) => c.subscriptionId);
    const total = rows.length;
    const pages = Math.max(1, Math.ceil(total / SUB_CT.size));
    if (SUB_CT.page > pages) SUB_CT.page = pages;
    const pageRows = rows.slice((SUB_CT.page - 1) * SUB_CT.size, SUB_CT.page * SUB_CT.size);
    const counts = { all: contractList().length, active: 0, unpaid: 0, cancelled: 0 };
    contractList().forEach((c) => { if (counts[c.status] != null) counts[c.status] += 1; });
    const tabs = SUB_CT_TABS.map((t) =>
      '<div class="tab' + (t.k === SUB_CT.tab ? ' active' : '') + '" data-ct-tab="' + t.k + '">' + t.label +
      '<span class="count-badge">' + (counts[t.k] || 0) + '</span></div>').join('');
    const tags = SUB_CT.kwApplied
      ? '<div class="flex gap-2 mt-3" style="flex-wrap:wrap"><span class="field-pill" data-clear-ct>' + esc(field.label) + ': ' + esc(SUB_CT.kwApplied) + ' <span class="x">&times;</span></span></div>'
      : '';
    const tableRows = pageRows.map((c) =>
      '<tr data-cid="' + esc(c.id) + '" style="cursor:pointer">' +
        '<td><div class="sub-clip" style="font-weight:600;color:var(--ink)">' + esc(c.customer) + '</div><div class="muted sub-clip" style="font-size:12px">' + esc(c.email) + '</div></td>' +
        '<td><div class="sub-clip">' + esc(c.plan) + '</div><div class="muted sub-clip" style="font-size:12px">' + esc(c.product) + '</div></td>' +
        '<td>' + esc(intervalLabel(c.interval)) + '</td>' +
        '<td class="sub-ct-next">' + (c.next ? contractDate(c.next) : '<span class="muted">—</span>') + '</td>' +
        '<td class="num">' + contractMoney(c.amount) + '</td>' +
        '<td>' + contractPill(c.status) + '</td>' +
        '<td style="text-align:center" data-stop><button class="bn-act icon-tip" data-view-ct="' + esc(c.id) + '" aria-label="View contract">' + I.eye + '</button></td>' +
      '</tr>').join('');
    let pagerNums = '';
    const pagerItem = (label, page, opts) => {
      opts = opts || {};
      return '<span class="pg-item' + (opts.active ? ' active' : '') + (opts.disabled ? ' disabled' : '') + '"' +
        (opts.disabled ? '' : ' data-ct-page="' + page + '"') + '>' + label + '</span>';
    };
    for (let p = 1; p <= pages; p++) pagerNums += pagerItem(String(p), p, { active: p === SUB_CT.page });
    const pager = '<div class="pg">' + pagerItem('‹', SUB_CT.page - 1, { disabled: SUB_CT.page <= 1 }) + pagerNums +
      pagerItem('›', SUB_CT.page + 1, { disabled: SUB_CT.page >= pages }) +
      '<select class="pg-size" id="ct-pgsize">' + ['20', '50', '100'].map((s) => '<option value="' + s + '"' + (Number(s) === SUB_CT.size ? ' selected' : '') + '>' + s + ' / page</option>').join('') + '</select></div>';
    paint(
      '<style>' + SUB_STYLES + '</style>' +
      '<div class="flex items-center justify-between mb-4" style="gap:12px"><div><h1 class="page-title">Contracts</h1>' +
        '<div class="muted" style="font-size:13px;margin-top:3px;line-height:1.5">Created after a successful BestCheckout payment. Shopify app contracts stay in that app.</div></div></div>' +
      '<div class="panel">' +
        '<div class="tabs" style="padding:0 8px">' + tabs + '</div>' +
        '<div class="card-pad" style="padding-bottom:8px"><div class="filter-bar">' +
          '<div class="flex items-center" style="min-width:400px">' +
            '<select class="filter-select" id="ct-kwtype" data-ui-fit data-ui-match-width style="border-top-right-radius:0;border-bottom-right-radius:0">' + kwOpts + '</select>' +
            '<div style="position:relative;flex:1">' +
              '<input class="filter-input" id="ct-kw" placeholder="' + esc(field.placeholder) + '" value="' + esc(SUB_CT.kw) + '" style="width:100%;padding-left:12px;padding-right:32px;border-top-left-radius:0;border-bottom-left-radius:0;margin-left:-1px" />' +
              '<span class="filter-ico">' + svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', 14) + '</span>' +
            '</div></div>' +
        '</div>' + tags + '</div>' +
        '<div style="overflow-x:auto"><table class="tbl sub-ct-tbl"><colgroup>' +
          '<col style="width:22%"><col style="width:26%"><col style="width:16%"><col style="width:132px"><col style="width:112px"><col style="width:100px"><col style="width:72px">' +
        '</colgroup><thead><tr>' +
          '<th>Customer</th><th>Subscription</th><th>Frequency</th><th class="sub-ct-next">Next charge</th><th class="num">Amount</th><th>Status</th><th style="text-align:center">Action</th>' +
        '</tr></thead><tbody id="ct-tbody">' +
          (tableRows || '<tr><td colspan="7" style="text-align:center;padding:40px" class="muted">No contracts in this view.</td></tr>') +
        '</tbody></table></div>' +
        '<div class="flex items-center justify-between card-pad"><span class="muted" style="font-size:13px">Total ' + total + ' records</span>' + pager + '</div>' +
      '</div>',
      'full'
    );
    const kwType = root.querySelector('#ct-kwtype');
    const kw = root.querySelector('#ct-kw');
    if (kwType) kwType.onchange = () => {
      SUB_CT.kwType = kwType.value;
      syncFilterPlaceholder(kw, SUB_CT_FIELDS, SUB_CT.kwType);
      if (SUB_CT.kwApplied) { SUB_CT.page = 1; renderContractList(); }
    };
    if (kw) {
      kw.oninput = () => { SUB_CT.kw = kw.value; };
      const commit = () => { SUB_CT.kw = kw.value; SUB_CT.kwApplied = SUB_CT.kw.trim(); SUB_CT.page = 1; renderContractList(); };
      kw.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } };
      kw.onblur = commit;
    }
    root.querySelectorAll('[data-clear-ct]').forEach((el) => el.onclick = () => { SUB_CT.kw = ''; SUB_CT.kwApplied = ''; SUB_CT.page = 1; renderContractList(); });
    root.querySelectorAll('[data-ct-tab]').forEach((el) => el.onclick = () => { SUB_CT.tab = el.getAttribute('data-ct-tab'); SUB_CT.page = 1; renderContractList(); });
    root.querySelectorAll('[data-ct-page]').forEach((el) => el.onclick = () => { SUB_CT.page = Number(el.getAttribute('data-ct-page')); renderContractList(); });
    const pg = root.querySelector('#ct-pgsize');
    if (pg) pg.onchange = () => { SUB_CT.size = Number(pg.value); SUB_CT.page = 1; renderContractList(); };
    root.querySelectorAll('#ct-tbody tr[data-cid]').forEach((tr) => tr.onclick = (e) => {
      if (e.target.closest('[data-stop]')) return;
      location.hash = '#/subscriptions/contracts/' + encodeURIComponent(tr.getAttribute('data-cid'));
    });
    root.querySelectorAll('[data-view-ct]').forEach((btn) => btn.onclick = (e) => {
      e.stopPropagation();
      location.hash = '#/subscriptions/contracts/' + encodeURIComponent(btn.getAttribute('data-view-ct'));
    });
  }

  function renderContractDetail(id) {
    const c = contractById(id);
    if (!c) { toast('This contract was not found'); location.hash = '#/subscriptions/contracts'; return; }
    const planLink = c.planKey
      ? '<a href="' + planHref(c.planKey) + '" style="color:var(--brand);font-weight:500;text-decoration:none">' + esc(c.plan) + '</a>'
      : esc(c.plan);
    const productCell = '<div class="flex items-center gap-2" style="justify-content:flex-end">' + subProductThumb(c.product, 28) + '<span>' + esc(c.product) + '</span></div>';
    const summary = contractRow('Subscription', planLink) + contractRow('Product', productCell) + contractRow('Quantity', c.qty || 1) +
      contractRow('Billing cycle', intervalLabel(c.interval)) + contractRow('Amount per cycle', contractMoney(c.amount)) +
      contractRow('Started', contractDate(c.startedAt)) + contractRow('Charges completed', c.cyclesDone || 0);
    const overdue = c.status === 'unpaid';
    const schedule = c.status === 'cancelled'
      ? '<div class="muted" style="font-size:13.5px">Ended on ' + contractDate(c.endedAt) + '. No further charges.</div>'
      : '<div style="font-size:13.5px;color:var(--ink)">' + (overdue
        ? '<span style="color:var(--err)">Payment overdue since <b>' + contractDate(c.next) + '</b></span>'
        : 'Next charge on <b>' + contractDate(c.next) + '</b>') + ' · ' + contractMoney(c.amount) + '</div>' +
        '<div class="muted" style="font-size:12px;margin-top:6px">Charged automatically via ' + esc(contractGateway(c.gateway)) + '.</div>';
    const history = !(c.history || []).length
      ? '<div class="muted" style="font-size:13px">No charges yet.</div>'
      : '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Order</th><th>Date</th><th class="num">Amount</th><th style="width:110px">Status</th></tr></thead><tbody>' +
        c.history.map((o) => {
          const href = orderHref(o.id);
          const label = esc(o.sn || o.id);
          return '<tr><td>' + (href ? '<a href="' + href + '" style="color:var(--brand);font-weight:500;text-decoration:none">' + label + '</a>' : label) + '</td><td>' + contractDate(o.date) + '</td><td class="num">' + contractMoney(o.amount) + '</td><td>' +
            '<span class="pill ' + (o.status === 'paid' ? 'pill-green' : o.status === 'failed' ? 'pill-red' : 'pill-gray') + '">' + (o.status === 'paid' ? 'Paid' : o.status === 'failed' ? 'Failed' : esc(o.status)) + '</span></td></tr>';
        }).join('') + '</tbody></table></div>';
    let upcoming = '';
    if (c.status === 'cancelled') upcoming = '<div class="muted" style="font-size:13px">No upcoming charges — this subscription has ended.</div>';
    else if (!c.next) upcoming = '<div class="muted" style="font-size:13px">No upcoming charges scheduled.</div>';
    else {
      const every = (c.interval && c.interval.every) || 1;
      const unit = (c.interval && c.interval.unit) || 'month';
      let rows = '';
      for (let i = 0; i < 4; i++) {
        const date = i === 0 ? c.next : addContractCycle(c.next, every, unit, i);
        const lbl = i === 0 ? (overdue ? 'Overdue' : 'Next charge') : 'Scheduled';
        const cls = (i === 0 && overdue) ? 'pill-red' : (i === 0 ? 'pill-blue' : 'pill-gray');
        rows += '<tr><td>' + contractDate(date) + '</td><td>' + esc(c.product) + '</td><td class="num">' + contractMoney(c.amount) + '</td><td><span class="pill ' + cls + '">' + lbl + '</span></td></tr>';
      }
      upcoming = '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th style="width:130px">Charge date</th><th>Product</th><th class="num" style="width:90px">Amount</th><th style="width:120px">Status</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<div class="muted" style="font-size:12px;margin-top:8px">Projected from the current schedule.</div>';
    }
    const ev = [{
      d: c.startedAt,
      t: 'Subscription started',
      sub: (c.source === 'post_purchase' ? 'Opened after a post-purchase add-on. ' : '') + 'Subscription: ' + c.plan,
    }];
    (c.history || []).forEach((o) => ev.push({
      d: o.date,
      t: (o.status === 'paid' ? 'Charge succeeded' : o.status === 'failed' ? 'Charge failed' : 'Charge ' + o.status) + ' · ' + contractMoney(o.amount),
      orderId: o.id, orderSn: o.sn,
    }));
    if (c.status === 'cancelled') ev.push({ d: c.endedAt, t: 'Subscription cancelled', sub: 'No further charges' });
    else if (c.next) ev.push({ d: c.next, t: 'Next charge scheduled', sub: contractMoney(c.amount), future: true });
    ev.sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')));
    const activity = '<div>' + ev.map((e, i) => {
      const last = i === ev.length - 1;
      const orderBit = e.orderId
        ? '<div class="muted" style="font-size:12px">Order <a href="' + orderHref(e.orderId) + '" style="color:var(--brand);text-decoration:none">' + esc(e.orderSn || e.orderId) + '</a></div>'
        : (e.sub ? '<div class="muted" style="font-size:12px">' + esc(e.sub) + '</div>' : '');
      return '<div style="display:flex;gap:12px">' +
        '<div style="flex:none;display:flex;flex-direction:column;align-items:center"><span style="width:10px;height:10px;border-radius:50%;flex:none;margin-top:3px;background:' + (e.future ? 'var(--ctl)' : 'var(--brand)') + '"></span>' +
        (last ? '' : '<span style="flex:1;width:2px;background:var(--hair);margin:2px 0"></span>') + '</div>' +
        '<div style="flex:1;min-width:0;padding-bottom:' + (last ? '0' : '16px') + '"><div style="font-size:13px;color:var(--ink);font-weight:500">' + esc(e.t) + '</div>' + orderBit + '</div>' +
        '<div class="muted" style="font-size:12px;white-space:nowrap;flex:none">' + (e.d ? contractDate(e.d) : '') + '</div></div>';
    }).join('') + '</div>';
    const actBtn = (act, txt, danger) => '<button class="btn btn-default" type="button" data-ca="' + act + '" style="width:100%;justify-content:center;margin-bottom:8px' + (danger ? ';color:var(--err);border-color:#f3c4ba' : '') + '">' + txt + '</button>';
    let actions = '';
    if (c.status === 'cancelled') actions = '<div class="muted" style="font-size:13px">Cancelled on ' + contractDate(c.endedAt) + '. No further charges.</div>';
    else {
      if (c.status === 'active') actions += actBtn('address', 'Edit shipping address');
      if (c.status === 'unpaid') actions += actBtn('retry', 'Retry payment now') + actBtn('method', 'Update payment method');
      actions += actBtn('cancel', 'Cancel subscription', true);
    }
    const customer = contractRow('Name', esc(c.customer)) + contractRow('Email', esc(c.email)) +
      '<div style="padding-top:8px;font-size:12.5px;color:var(--ink-body);line-height:1.5"><span class="muted">Ships to</span><br>' + esc(c.address) + '</div>';
    const payment = contractRow('Method', esc(c.method || '—')) + contractRow('Gateway', esc(contractGateway(c.gateway)));
    paint(
      '<style>' + SUB_STYLES + '</style>' +
      '<div class="detail-wrap">' +
        '<div class="flex items-center justify-between mb-6"><div class="flex items-center gap-2">' +
          '<a class="back-btn" href="#/subscriptions/contracts" title="Back">' + I.chevL + '</a>' +
          '<span class="page-title">' + esc(c.customer) + '</span> ' + contractPill(c.status) +
        '</div><span class="muted" style="font-size:13px">Contracts ID：' + esc(c.subscriptionId != null && c.subscriptionId !== '' ? String(c.subscriptionId) : String(c.id || '').replace(/^SUB-/i, '')) + '</span></div>' +
        '<div class="detail-cols"><div class="detail-main">' +
          contractCard('Subscription', summary) +
          contractCard('Billing schedule', schedule) +
          contractCard('Upcoming orders', upcoming) +
          contractCard('Past orders', history) +
          contractCard('Activity log', activity) +
        '</div><div class="detail-rail">' +
          contractCard('Manage', actions) +
          contractCard('Customer', customer) +
          contractCard('Payment', payment) +
        '</div></div></div>',
      'full'
    );
    root.querySelectorAll('[data-ca]').forEach((btn) => btn.onclick = () => handleContractAction(c, btn.getAttribute('data-ca')));
  }

  function handleContractAction(c, act) {
    if (act === 'retry') {
      c.status = 'active';
      toast('Payment retried — charge succeeded');
      renderContractDetail(c.id);
      return;
    }
    if (act === 'cancel') {
      window.UI.confirm({
        title: 'Cancel subscription',
        content: 'Cancel this subscription? It will stop future charges.',
        okText: 'Cancel subscription',
        danger: true,
        onOk: () => {
          c.status = 'cancelled';
          c.endedAt = '2026-09-05';
          c.next = '';
          toast('Subscription cancelled');
          renderContractDetail(c.id);
        },
      });
      return;
    }
    if (act === 'address') return openContractAddressModal(c);
    if (act === 'method') toast('Update payment method — opens the gateway hosted page in production');
  }

  const SA_GEO = [
    { name: 'United States', aliases: ['US', 'USA'], iso: 'US', dial: '+1', states: [
      { name: 'Oregon', aliases: ['OR'], cities: ['Portland', 'Eugene', 'Salem'] },
      { name: 'California', aliases: ['CA'], cities: ['San Francisco', 'San Diego', 'Los Angeles'] },
      { name: 'Washington', aliases: ['WA'], cities: ['Seattle', 'Tacoma', 'Bellevue'] },
      { name: 'Colorado', aliases: ['CO'], cities: ['Denver', 'Boulder', 'Colorado Springs'] },
      { name: 'Illinois', aliases: ['IL'], cities: ['Chicago', 'Naperville'] },
      { name: 'New York', aliases: ['NY'], cities: ['New York', 'Brooklyn', 'Buffalo'] },
      { name: 'Texas', aliases: ['TX'], cities: ['Houston', 'Austin', 'Dallas'] },
      { name: 'Florida', aliases: ['FL'], cities: ['Miami', 'Orlando', 'Tampa'] },
    ] },
    { name: 'Canada', aliases: ['CA'], iso: 'CA', dial: '+1', states: [
      { name: 'Ontario', aliases: ['ON'], cities: ['Toronto', 'Ottawa'] },
      { name: 'British Columbia', aliases: ['BC'], cities: ['Vancouver', 'Victoria'] },
    ] },
    { name: 'United Kingdom', aliases: ['UK', 'GB'], iso: 'GB', dial: '+44', states: [
      { name: 'England', aliases: ['ENG'], cities: ['London', 'Manchester'] },
      { name: 'Scotland', aliases: ['SCT'], cities: ['Edinburgh', 'Glasgow'] },
    ] },
    { name: 'Australia', aliases: ['AU'], iso: 'AU', dial: '+61', states: [
      { name: 'New South Wales', aliases: ['NSW'], cities: ['Sydney', 'Newcastle'] },
      { name: 'Victoria', aliases: ['VIC'], cities: ['Melbourne', 'Geelong'] },
    ] },
    { name: 'Germany', aliases: ['DE'], iso: 'DE', dial: '+49', states: [
      { name: 'Berlin', aliases: ['BE'], cities: ['Berlin'] },
      { name: 'Bavaria', aliases: ['BY'], cities: ['Munich'] },
    ] },
    { name: 'Singapore', aliases: ['SG'], iso: 'SG', dial: '+65', states: [
      { name: 'Singapore', aliases: ['SG'], cities: ['Singapore'] },
    ] },
  ];
  function saGeoMatch(list, raw, pick) {
    const q = String(raw || '').trim().toLowerCase();
    if (!q) return null;
    return (list || []).find((item) => {
      const name = pick(item);
      return name.toLowerCase() === q || (item.aliases || []).some((a) => String(a).toLowerCase() === q);
    }) || null;
  }
  function saGeoCountry(raw) { return saGeoMatch(SA_GEO, raw, (c) => c.name); }
  function saGeoState(country, raw) { return saGeoMatch((country && country.states) || [], raw, (s) => s.name); }
  function saGeoNames(list) { return (list || []).map((x) => (typeof x === 'string' ? x : x.name)); }
  function saParsePhone(raw, countryObj) {
    const text = String(raw || '').trim();
    const codes = SA_GEO.slice().sort((a, b) => b.dial.length - a.dial.length);
    for (let i = 0; i < codes.length; i++) {
      const c = codes[i];
      if (text === c.dial || text.startsWith(c.dial)) {
        const local = text.slice(c.dial.length).replace(/^[\s-]*/, '');
        return { country: (countryObj && countryObj.dial === c.dial) ? countryObj : c, local };
      }
    }
    return { country: countryObj || SA_GEO[0], local: text };
  }
  function saFormatPhone(dial, local) {
    const num = String(local || '').trim();
    if (!num) return '';
    return (String(dial || '').trim() || '+1') + ' ' + num;
  }
  function saDialCodes() {
    const seen = {};
    return SA_GEO.filter((c) => {
      if (seen[c.dial]) return false;
      seen[c.dial] = true;
      return true;
    }).map((c) => c.dial);
  }

  function openContractAddressModal(c) {
    const parts = String(c.address || '').split(',').map((x) => x.trim()).filter(Boolean);
    const street = parts[0] || '';
    const countryRaw = parts.length >= 4 ? parts[parts.length - 1] : '';
    const stateZip = parts.length >= 3 ? parts[parts.length - 2] : '';
    const szM = stateZip.match(/^(.*?)\s+(\S+)$/);
    const stateRaw = szM ? szM[1] : stateZip;
    const zip = szM ? szM[2] : '';
    const cityRaw = parts.length >= 4 ? parts[1] : '';
    const countryObj = saGeoCountry(countryRaw);
    const stateObj = saGeoState(countryObj, stateRaw);
    const country = countryObj ? countryObj.name : countryRaw;
    const state = stateObj ? stateObj.name : stateRaw;
    const cityList = stateObj ? stateObj.cities.slice() : [];
    const city = cityRaw && cityList.indexOf(cityRaw) < 0 ? cityRaw : (cityRaw || '');
    const parsedPhone = saParsePhone(c.phone, countryObj);
    const nm = String(c.customer || '').trim().split(/\s+/);
    const first = nm.length > 1 ? nm.slice(0, -1).join(' ') : (nm[0] || '');
    const last = nm.length > 1 ? nm[nm.length - 1] : '';
    const SA_REQ = [
      { id: 'sa-email', err: 'Enter an email.' },
      { id: 'sa-country', err: 'Select a country/region.' },
      { id: 'sa-first', err: 'Enter a first name.' },
      { id: 'sa-last', err: 'Enter a last name.' },
      { id: 'sa-addr', err: 'Enter an address.' },
      { id: 'sa-state', err: 'Select a state.' },
      { id: 'sa-city', err: 'Select a city.' },
      { id: 'sa-zip', err: 'Enter a ZIP code.' },
    ];
    const floatInp = (id, label, val) =>
      '<div class="sa-field">' +
        '<label class="sa-float' + (String(val || '').trim() ? ' has-value' : '') + '">' +
          '<span class="sa-float-label">' + esc(label) + '</span>' +
          '<input class="sa-input" id="' + id + '" placeholder=" " value="' + esc(val || '') + '" autocomplete="off" />' +
        '</label>' +
        '<div class="sa-ferr" id="' + id + '-err" hidden></div>' +
      '</div>';
    const floatSel = (id, label, val, options) => {
      const cur = String(val || '');
      const names = (options || []).slice();
      if (cur && names.indexOf(cur) < 0) names.unshift(cur);
      return '<div class="sa-field">' +
        '<label class="sa-float' + (cur ? ' has-value' : '') + '">' +
          '<span class="sa-float-label">' + esc(label) + '</span>' +
          '<select class="sa-input sa-select" id="' + id + '" data-ui-compact>' +
            '<option value="" hidden></option>' +
            names.map((n) => '<option value="' + esc(n) + '"' + (n === cur ? ' selected' : '') + '>' + esc(n) + '</option>').join('') +
          '</select>' +
        '</label>' +
        '<div class="sa-ferr" id="' + id + '-err" hidden></div>' +
      '</div>';
    };
    const phoneField = () => {
      const dial = ((parsedPhone.country && parsedPhone.country.dial) || '+1');
      const local = parsedPhone.local || '';
      const opts = saDialCodes().map((code) =>
        '<option value="' + esc(code) + '"' + (code === dial ? ' selected' : '') + '>' + esc(code) + '</option>'
      ).join('');
      return '<div class="sa-field">' +
        '<div class="sa-phone">' +
          '<label class="sa-dial">' +
            '<select class="sa-dial-sel" id="sa-dial" data-ui-compact aria-label="Country calling code">' + opts + '</select>' +
          '</label>' +
          '<label class="sa-float' + (local ? ' has-value' : '') + '">' +
            '<span class="sa-float-label">Phone</span>' +
            '<input class="sa-input" id="sa-phone" placeholder=" " value="' + esc(local) + '" autocomplete="tel" />' +
          '</label>' +
        '</div>' +
      '</div>';
    };
    const body =
      '<style>' +
        '.sa-field{margin-bottom:12px}' +
        '.sa-float{position:relative;display:block;min-width:0}' +
        '.sa-float-label{position:absolute;z-index:3;top:50%;left:12px;max-width:calc(100% - 24px);color:#8c8c8c;font-size:14px;line-height:1.25;transform:translateY(-50%);pointer-events:none;overflow:visible;white-space:nowrap;transition:top .12s ease,transform .12s ease,font-size .12s ease}' +
        '.sa-float:has(.sa-select) .sa-float-label{max-width:calc(100% - 44px)}' +
        '.sa-input{width:100%;height:50px;padding:18px 12px 6px;border:1px solid var(--ctl);border-radius:8px;font-size:14px;background:#fff;box-sizing:border-box}' +
        '.sa-input::placeholder{color:transparent}' +
        '.sa-input:focus{outline:none;border-color:var(--brand)}' +
        '.sa-select{-webkit-appearance:none;appearance:none;cursor:pointer;padding-right:32px;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'14\' height=\'14\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%238c8c8c\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m6 9 6 6 6-6\'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center}' +
        '.sa-float:focus-within .sa-float-label,.sa-float.has-value .sa-float-label{top:8px;font-size:11px;transform:none}' +
        '.sa-float.is-error .sa-input,.sa-float.is-error .sa-input:focus{border-color:var(--err)}' +
        '.sa-ferr{color:var(--err);font-size:12px;margin-top:6px;line-height:1.4}' +
        '.sa-phone{display:flex;align-items:stretch;border:1px solid var(--ctl);border-radius:8px;background:#fff;overflow:hidden}' +
        '.sa-phone:focus-within{border-color:var(--brand)}' +
        '.sa-dial{position:relative;flex:none;display:flex;align-items:center;border-right:1px solid var(--ctl)}' +
        '.sa-dial-sel{-webkit-appearance:none;appearance:none;height:50px;border:0;padding:0 26px 0 12px;min-width:68px;background-color:transparent;font-size:14px;color:var(--ink);cursor:pointer;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'14\' height=\'14\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%238c8c8c\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m6 9 6 6 6-6\'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 8px center}' +
        '.sa-dial-sel:focus{outline:none}' +
        '.sa-phone .sa-float{flex:1;min-width:0}' +
        '.sa-phone .sa-input{border:0;border-radius:0;height:50px}' +
        '.sa-phone .sa-input:focus{border:0}' +
        '.sa-float .ui-select.sa-select,.sa-dial .ui-select.sa-dial-sel{background-image:none;z-index:auto}' +
        '.sa-float .ui-select:hover,.sa-dial .ui-select:hover{z-index:auto}' +
        '.sa-float .ui-select .ui-select-label{flex:1;min-width:0;align-self:flex-end;height:22px;transform:none}' +
        '.sa-float:focus-within .ui-select.sa-input{border-color:var(--brand)}' +
        '.sa-float.is-error .ui-select.sa-input,.sa-float.is-error .ui-select.sa-input:focus{border-color:var(--err)}' +
        '.sa-dial .ui-select.sa-dial-sel{background-image:none;border:0;height:50px;min-width:68px;padding:0 8px 0 12px;background-color:transparent}' +
        '.sa-dial .ui-select .ui-select-label{transform:none}' +
        '.sa-phone .ui-select.sa-input{border:0}' +
      '</style>' +
      '<div style="font-size:13px;font-weight:500;color:var(--ink);margin-bottom:8px">Contact</div>' +
      floatInp('sa-email', 'Email', c.email) +
      '<div style="font-size:13px;font-weight:500;color:var(--ink);margin:4px 0 8px">Delivery</div>' +
      floatSel('sa-country', 'Country/Region', country, saGeoNames(SA_GEO)) +
      '<div class="grid grid-cols-2 gap-3"><div>' + floatInp('sa-first', 'First name', first) + '</div><div>' + floatInp('sa-last', 'Last name', last) + '</div></div>' +
      floatInp('sa-addr', 'Address', street) +
      floatInp('sa-apt', 'Apartment, suite, etc. (optional)', '') +
      '<div class="grid grid-cols-3 gap-3"><div>' + floatSel('sa-state', 'State', state, saGeoNames((countryObj && countryObj.states) || [])) + '</div><div>' + floatSel('sa-city', 'City', city, cityList) + '</div><div>' + floatInp('sa-zip', 'ZIP code', zip) + '</div></div>' +
      phoneField();
    const backdrop = document.createElement('div'); backdrop.className = 'modal-backdrop';
    const m = document.createElement('div'); m.className = 'modal'; m.style.width = '760px'; m.style.maxWidth = 'calc(100vw - 32px)';
    m.innerHTML =
      '<div class="modal-head flex items-center justify-between"><span>Edit shipping address</span><span data-x style="cursor:pointer;font-size:18px;line-height:1;color:var(--muted)">&times;</span></div>' +
      '<div class="modal-body">' + body + '</div>' +
      '<div class="modal-foot"><button class="btn btn-default" data-cancel>Cancel</button><button class="btn btn-primary" data-ok>Save</button></div>';
    backdrop.appendChild(m); document.body.appendChild(backdrop);
    if (window.UI && window.UI.scan) window.UI.scan(m);
    const close = () => {
      if (window.UI && window.UI.closePop) window.UI.closePop();
      backdrop.remove();
    };
    const setFieldErr = (id, msg) => {
      const el = m.querySelector('#' + id);
      const wrap = el && el.closest('.sa-float');
      const err = m.querySelector('#' + id + '-err');
      if (wrap) wrap.classList.toggle('is-error', !!msg);
      if (err) { err.textContent = msg || ''; err.hidden = !msg; }
    };
    const syncFloat = (el) => {
      const wrap = el.closest('.sa-float');
      if (wrap) wrap.classList.toggle('has-value', String(el.value || '').length > 0);
    };
    const fillSelect = (sel, options, current) => {
      if (!sel) return;
      const cur = String(current || '');
      const names = (options || []).slice();
      if (cur && names.indexOf(cur) < 0) names.unshift(cur);
      sel.innerHTML = '<option value="" hidden></option>' + names.map((n) =>
        '<option value="' + esc(n) + '"' + (n === cur ? ' selected' : '') + '>' + esc(n) + '</option>'
      ).join('');
      syncFloat(sel);
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const countrySel = m.querySelector('#sa-country');
    const stateSel = m.querySelector('#sa-state');
    const citySel = m.querySelector('#sa-city');
    const dialSel = m.querySelector('#sa-dial');
    m.querySelectorAll('.sa-input').forEach((el) => {
      syncFloat(el);
      el.addEventListener('input', () => { syncFloat(el); setFieldErr(el.id, ''); });
      el.addEventListener('change', () => { syncFloat(el); setFieldErr(el.id, ''); });
    });
    if (countrySel) countrySel.addEventListener('change', () => {
      const next = saGeoCountry(countrySel.value);
      fillSelect(stateSel, saGeoNames((next && next.states) || []), '');
      fillSelect(citySel, [], '');
      if (dialSel && next) {
        dialSel.value = next.dial;
        dialSel.dispatchEvent(new Event('change', { bubbles: true }));
      }
      setFieldErr('sa-state', '');
      setFieldErr('sa-city', '');
    });
    if (stateSel) stateSel.addEventListener('change', () => {
      const nextCountry = saGeoCountry(countrySel && countrySel.value);
      const nextState = saGeoState(nextCountry, stateSel.value);
      fillSelect(citySel, (nextState && nextState.cities) || [], '');
      setFieldErr('sa-city', '');
    });
    m.querySelector('[data-x]').onclick = close;
    m.querySelector('[data-cancel]').onclick = close;
    backdrop.onclick = (e) => { if (e.target === backdrop) close(); };
    m.querySelector('[data-ok]').onclick = () => {
      let bad = false;
      SA_REQ.forEach((f) => {
        const empty = !m.querySelector('#' + f.id).value.trim();
        setFieldErr(f.id, empty ? f.err : '');
        if (empty) bad = true;
      });
      if (bad) return;
      const g = (fid) => m.querySelector('#' + fid).value.trim();
      c.email = g('sa-email');
      c.phone = saFormatPhone(dialSel && dialSel.value, g('sa-phone'));
      c.customer = (g('sa-first') + ' ' + g('sa-last')).trim();
      c.address = [g('sa-addr'), g('sa-apt'), g('sa-city'), (g('sa-state') + ' ' + g('sa-zip')).trim(), g('sa-country')].filter(Boolean).join(', ');
      close();
      toast('Address updated');
      renderContractDetail(c.id);
    };
  }

  function renderSubscriptionList() {
    let rows = merchantPlans().slice();
    if (SUB_LST.kwApplied) {
      const q = SUB_LST.kwApplied.toLowerCase();
      rows = rows.filter((p) => {
        if (SUB_LST.kwType === 'product' || SUB_LST.kwType === 'product_title') return (p.product || '').toLowerCase().indexOf(q) >= 0;
        if (SUB_LST.kwType === 'product_id') return matchShopifyProductId(p.productId, q);
        if (SUB_LST.kwType === 'id') return String(planKey(p)).toLowerCase().indexOf(q) >= 0;
        return (p.name || '').toLowerCase().indexOf(q) >= 0;
      });
    }
    if (SUB_LST.visibility === 'checkout') rows = rows.filter((p) => planSurface(p) === 'checkout');
    if (SUB_LST.visibility === 'shopify' || SUB_LST.visibility === 'pdp') rows = rows.filter((p) => planSurface(p) === 'pdp');
    if (SUB_LST.status === 'active') rows = rows.filter((p) => (p.status || 'active') === 'active');
    if (SUB_LST.status === 'draft') rows = rows.filter((p) => p.status === 'draft');
    sortByCreatedDesc(rows, (p) => subscriptionDisplayId(planKey(p)));
    const searchIco = svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', 16);
    const kwField = SUB_KW_FIELDS.find((o) => o.value === SUB_LST.kwType) || SUB_KW_FIELDS[0];
    const kwOpts = SUB_KW_FIELDS.map((o) => '<option value="' + o.value + '"' + (SUB_LST.kwType === o.value ? ' selected' : '') + '>' + o.label + '</option>').join('');
    const tags = [];
    if (SUB_LST.kwApplied) tags.push('<span class="field-pill" data-clear="kw">' + esc(kwField.label) + ': ' + esc(SUB_LST.kwApplied) + ' <span class="x">&times;</span></span>');
    if (SUB_LST.visibility) tags.push('<span class="field-pill" data-clear="visibility">Shown on: ' + esc(SUB_LST.visibility === 'checkout' ? 'Checkout' : 'Product page + Checkout') + ' <span class="x">&times;</span></span>');
    if (SUB_LST.status) tags.push('<span class="field-pill" data-clear="status">Status: ' + (SUB_LST.status === 'active' ? 'Activated' : 'Deactivated') + ' <span class="x">&times;</span></span>');
    const total = rows.length;
    const pages = Math.max(1, Math.ceil(total / SUB_LST.size));
    if (SUB_LST.page > pages) SUB_LST.page = pages;
    const pageRows = rows.slice((SUB_LST.page - 1) * SUB_LST.size, SUB_LST.page * SUB_LST.size);
    const pagerItem = (label, p, opts) => {
      opts = opts || {};
      return '<span class="pg-item' + (opts.active ? ' active' : '') + (opts.disabled ? ' disabled' : '') + '"' + (opts.disabled ? '' : ' data-sub-page="' + p + '"') + '>' + label + '</span>';
    };
    let pagerNums = '';
    for (let p = 1; p <= pages; p++) pagerNums += pagerItem(String(p), p, { active: p === SUB_LST.page });
    const pager = '<div class="pg">' + pagerItem('‹', SUB_LST.page - 1, { disabled: SUB_LST.page <= 1 }) + pagerNums + pagerItem('›', SUB_LST.page + 1, { disabled: SUB_LST.page >= pages }) +
      '<select class="pg-size" id="sub-pgsize">' + ['20', '50', '100'].map((s) => '<option value="' + s + '"' + (Number(s) === SUB_LST.size ? ' selected' : '') + '>' + s + ' / page</option>').join('') + '</select></div>';
    const tableRows = pageRows.map((p) => {
      const statusCell = (p.status || 'active') === 'active'
        ? '<span class="pill pill-green">Activated</span>'
        : '<span class="pill pill-gray">Deactivated</span>';
      const bun = activeBundleFor(p.product, p.productId);
      const prodCell = bun
        ? subProductThumb(p.product, 36) +
          '<div style="min-width:0"><div class="sub-clip" data-tip="' + esc(bun.name) + '">' + esc(bun.name) + '</div>' +
          '<div class="sub-bun"><span class="pill pill-blue sub-src-tag">Sold as a bundle</span></div></div>'
        : subProductThumb(p.product, 36) +
          '<div style="min-width:0"><div class="sub-clip" data-tip="' + esc(p.product) + '">' + esc(p.product) + '</div></div>';
      return '<tr data-plan="' + esc(planKey(p)) + '" style="cursor:pointer">' +
        '<td><div class="sub-clip" style="font-weight:600;color:var(--ink)" data-tip="' + esc(p.name || '') + '">' + esc(p.name) + '</div><div class="muted sub-clip" style="font-size:12px">' + esc(planKey(p)) + '</div></td>' +
        '<td class="sub-prod"><div class="flex items-center gap-2" style="min-width:0">' + prodCell + '</div></td>' +
        '<td class="sub-offer" data-tip="' + esc(intervalDiscountTitle(p)).replace(/\n/g, '&#10;') + '">' + intervalDiscountCell(p) + '</td>' +
        '<td class="sub-vis">' + visibilityPills(p) + '</td>' +
        '<td>' + statusCell + '</td>' +
        '<td style="text-align:center;white-space:nowrap" data-stop><button class="bn-act icon-tip" data-view="' + esc(planKey(p)) + '" aria-label="View subscription">' + I.eye + '</button></td>' +
      '</tr>';
    }).join('');
    paint(
      '<style>' + SUB_STYLES + '</style>' +
      '<div class="flex items-center justify-between mb-4" style="gap:12px"><div><h1 class="page-title">Subscriptions</h1>' +
        '<div class="muted" style="font-size:13px;margin-top:3px;line-height:1.5;max-width:920px">Create subscriptions here. Plans from Shopify, Appstle, Skio, or Kaching are not imported — recreate them if you still need them. With an active Bundle, shoppers pick One-time or Subscribe & Save on the product page. Without a Bundle, BestCheckout does not take over the product page; checkout follows the shopper\'s subscribe checkbox only when this plan is active.</div></div>' +
        '<div class="flex items-center gap-2"><a class="btn btn-primary" href="#/subscriptions/new">Add subscription</a></div></div>' +
      '<div class="panel">' +
        '<div class="card-pad" style="padding-bottom:8px"><div class="filter-bar">' +
          '<div class="flex items-center" style="min-width:400px">' +
            '<select class="filter-select" id="sub-kwtype" data-ui-fit data-ui-match-width style="border-top-right-radius:0;border-bottom-right-radius:0">' + kwOpts + '</select>' +
            '<div style="position:relative;flex:1">' +
              '<input class="filter-input" id="sub-kw" placeholder="' + esc(kwField.placeholder) + '" value="' + esc(SUB_LST.kw) + '" style="width:100%;padding-left:12px;padding-right:32px;border-top-left-radius:0;border-bottom-left-radius:0;margin-left:-1px" />' +
              '<span class="filter-ico">' + searchIco + '</span>' +
            '</div></div>' +
          '<select class="filter-select" id="sub-vis" style="width:230px"><option value="">All visibility</option><option value="pdp"' + (SUB_LST.visibility === 'pdp' || SUB_LST.visibility === 'shopify' ? ' selected' : '') + '>Product page + Checkout</option><option value="checkout"' + (SUB_LST.visibility === 'checkout' ? ' selected' : '') + '>Checkout</option></select>' +
          '<select class="filter-select" id="sub-status" style="width:150px"><option value="">All status</option><option value="active"' + (SUB_LST.status === 'active' ? ' selected' : '') + '>Activated</option><option value="draft"' + (SUB_LST.status === 'draft' ? ' selected' : '') + '>Deactivated</option></select>' +
        '</div>' + (tags.length ? '<div class="flex items-center gap-2 mt-3" style="flex-wrap:wrap" id="sub-tags">' + tags.join('') + '</div>' : '') + '</div>' +
        '<div style="overflow-x:auto"><table class="tbl sub-tbl"><colgroup>' +
          '<col style="width:22%"><col style="width:24%"><col style="width:26%"><col style="width:11%"><col style="width:11%"><col style="width:6%">' +
        '</colgroup><thead><tr>' +
          '<th>Subscription</th><th>Product</th><th>Billing</th><th>Shown on</th><th>Status</th><th style="text-align:center">Action</th>' +
        '</tr></thead><tbody id="bc-sub-tbody">' +
          (tableRows || '<tr><td colspan="6" style="text-align:center;padding:40px" class="muted">No subscriptions yet. Add a subscription to offer Subscribe & Save.</td></tr>') +
        '</tbody></table></div>' +
        '<div class="flex items-center justify-between card-pad"><span class="muted" style="font-size:13px">Total ' + total + ' records</span>' + pager + '</div>' +
      '</div>',
      'full'
    );
    const applyFilters = () => {
      SUB_LST.kw = (root.querySelector('#sub-kw') || {}).value || '';
      SUB_LST.kwApplied = SUB_LST.kw.trim();
      SUB_LST.kwType = (root.querySelector('#sub-kwtype') || {}).value || SUB_LST.kwType;
      SUB_LST.visibility = (root.querySelector('#sub-vis') || {}).value || '';
      SUB_LST.status = (root.querySelector('#sub-status') || {}).value || '';
      SUB_LST.page = 1;
      renderSubscriptionList();
    };
    const kwType = root.querySelector('#sub-kwtype');
    const kw = root.querySelector('#sub-kw');
    if (kwType) kwType.onchange = () => {
      SUB_LST.kwType = kwType.value;
      syncFilterPlaceholder(kw, SUB_KW_FIELDS, SUB_LST.kwType);
      if (SUB_LST.kwApplied) { SUB_LST.page = 1; renderSubscriptionList(); }
    };
    if (kw) {
      kw.oninput = () => { SUB_LST.kw = kw.value; };
      const commit = () => { SUB_LST.kw = kw.value; SUB_LST.kwApplied = SUB_LST.kw.trim(); SUB_LST.page = 1; renderSubscriptionList(); };
      kw.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } };
      kw.onblur = commit;
    }
    ['sub-vis', 'sub-status'].forEach((id) => {
      const el = root.querySelector('#' + id);
      if (el) el.onchange = applyFilters;
    });
    root.querySelectorAll('#sub-tags [data-clear]').forEach((tg) => tg.onclick = () => {
      const k = tg.getAttribute('data-clear');
      if (k === 'kw') { SUB_LST.kw = ''; SUB_LST.kwApplied = ''; }
      if (k === 'visibility') SUB_LST.visibility = '';
      if (k === 'status') SUB_LST.status = '';
      SUB_LST.page = 1;
      renderSubscriptionList();
    });
    const pgSize = root.querySelector('#sub-pgsize');
    if (pgSize) pgSize.onchange = () => { SUB_LST.size = Number(pgSize.value) || 20; SUB_LST.page = 1; renderSubscriptionList(); };
    root.querySelectorAll('[data-sub-page]').forEach((el) => el.onclick = () => { SUB_LST.page = Number(el.getAttribute('data-sub-page')); renderSubscriptionList(); });
    root.querySelectorAll('#bc-sub-tbody tr[data-plan]').forEach((tr) => tr.onclick = (e) => {
      if (e.target.closest('[data-stop]')) return;
      location.hash = '#/subscriptions/edit/' + encodeURIComponent(tr.getAttribute('data-plan'));
    });
    root.querySelectorAll('[data-view]').forEach((btn) => btn.onclick = (e) => {
      e.stopPropagation();
      location.hash = '#/subscriptions/edit/' + encodeURIComponent(btn.getAttribute('data-view'));
    });
  }

  const SUB_PREFILL_KEY = 'bcSubFromBundle';
  function consumeBundleSubPrefill() {
    try {
      const raw = sessionStorage.getItem(SUB_PREFILL_KEY);
      if (!raw) return null;
      sessionStorage.removeItem(SUB_PREFILL_KEY);
      const o = JSON.parse(raw);
      return o && String(o.product || '').trim() ? o : null;
    } catch (e) { return null; }
  }
  function blankSubscription() {
    return {
      origin: 'bestcheckout',
      visibility: 'checkout',
      status: 'draft',
      name: '',
      product: '',
      productSku: '',
      productId: '',
      image: '',
      catalogPrice: '',
      itemType: '',
      bundleId: '',
      tierIndex: 0,
      minCycles: 0,
      widgetStyle: 'radio',
      forceSubscription: false,
      showDeliveryDetails: true,
      interval: { every: 1, unit: 'month' },
      discount: { type: 'percent', value: 10 },
      sourceApp: 'BestCheckout',
      mapping: 'local',
    };
  }
  function normalizeSubscriptionEdit(p) {
    if (!p.interval) p.interval = { every: 1, unit: 'month' };
    if (!p.discount) p.discount = { type: 'percent', value: 10 };
    if (p.minCycles == null || p.minCycles === '') p.minCycles = 0;
    if (!p.widgetStyle) p.widgetStyle = 'radio';
    p.forceSubscription = !!p.forceSubscription;
    p.showDeliveryDetails = p.showDeliveryDetails !== false;
    if (!p.itemType) {
      const bun = activeBundleFor(p.product, p.productId);
      p.itemType = bun ? 'bundle' : (p.product ? 'product' : '');
      if (bun) {
        p.bundleId = bun.id;
        if (p.tierIndex == null) p.tierIndex = bun.defaultTier != null ? bun.defaultTier : 0;
      }
    }
    return p;
  }

  function collectSubscriptionForm() {
    if (!SUB_EDIT || !isLocalPlan(SUB_EDIT)) return;
    const name = root.querySelector('#pl-name') || root.querySelector('#sub-name');
    if (name) SUB_EDIT.name = name.value || '';
    const every = root.querySelector('#pl-every') || root.querySelector('#sub-every');
    if (every) SUB_EDIT.interval.every = Number(every.value || 0);
    const unit = root.querySelector('#pl-unit') || root.querySelector('#sub-unit');
    if (unit) SUB_EDIT.interval.unit = unit.value || 'month';
    const dval = root.querySelector('#pl-discval') || root.querySelector('#sub-dval');
    if (dval) SUB_EDIT.discount.value = dval.value;
    const min = root.querySelector('#pl-min');
    if (min) SUB_EDIT.minCycles = Number(min.value || 0);
    const status = root.querySelector('.pl-statusr:checked');
    if (status) SUB_EDIT.status = status.value;
    else if (root.querySelector('#sub-status-sw')) {
      SUB_EDIT.status = root.querySelector('#sub-status-sw').classList.contains('on') ? 'active' : 'draft';
    }
  }
  function subscriptionSnapshot() {
    return JSON.stringify({
      name: String((SUB_EDIT && SUB_EDIT.name) || ''),
      product: String((SUB_EDIT && SUB_EDIT.product) || ''),
      productSku: String((SUB_EDIT && SUB_EDIT.productSku) || ''),
      productId: String((SUB_EDIT && SUB_EDIT.productId) || ''),
      image: String((SUB_EDIT && SUB_EDIT.image) || ''),
      catalogPrice: SUB_EDIT && SUB_EDIT.catalogPrice,
      status: (SUB_EDIT && SUB_EDIT.status) === 'draft' ? 'draft' : 'active',
      every: Number(SUB_EDIT && SUB_EDIT.interval && SUB_EDIT.interval.every) || 0,
      unit: (SUB_EDIT && SUB_EDIT.interval && SUB_EDIT.interval.unit) || 'month',
      dtype: (SUB_EDIT && SUB_EDIT.discount && SUB_EDIT.discount.type) || 'percent',
      dval: String((SUB_EDIT && SUB_EDIT.discount && SUB_EDIT.discount.value) ?? ''),
      minCycles: Number((SUB_EDIT && SUB_EDIT.minCycles) || 0),
      widgetStyle: (SUB_EDIT && SUB_EDIT.widgetStyle) || 'radio',
      forceSubscription: !!(SUB_EDIT && SUB_EDIT.forceSubscription),
      showDeliveryDetails: !SUB_EDIT || SUB_EDIT.showDeliveryDetails !== false,
      itemType: (SUB_EDIT && SUB_EDIT.itemType) || '',
      bundleId: (SUB_EDIT && SUB_EDIT.bundleId) || '',
      tierIndex: Number((SUB_EDIT && SUB_EDIT.tierIndex) || 0),
    });
  }
  function isSubscriptionDirty() {
    return !!(SUB_EDIT && SUB_EDIT_ORIGIN != null && subscriptionSnapshot() !== SUB_EDIT_ORIGIN);
  }
  function syncSubscriptionUnsaved() {
    if (window.UI && window.UI.setUnsavedBar) window.UI.setUnsavedBar(root, isSubscriptionDirty());
  }
  function resetSubscriptionEditor() {
    SUB_EDIT = null;
    SUB_EDIT_KEY = null;
    SUB_EDIT_ORIGIN = null;
    SUB_EDIT_BACKUP = null;
    SUB_ERRORS = {};
  }

  function scrollToFirstSubscriptionError() {
    requestAnimationFrame(() => {
      const el = root && root.querySelector('.has-error, .sub-err');
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const focusable = (el.matches && el.matches('input,select,textarea,button')) ? el : el.querySelector('input,select,textarea,button');
      if (focusable && focusable.focus) focusable.focus({ preventScroll: true });
    });
  }

  function validateSubscription() {
    SUB_ERRORS = {};
    const name = String(SUB_EDIT.name || '').trim();
    if (!name) SUB_ERRORS.name = 'Please enter a subscription name.';
    else if (name.length > 255) SUB_ERRORS.name = 'Please enter a subscription name.';
    if (!String(SUB_EDIT.product || '').trim()) SUB_ERRORS.product = 'Select a Shopify product.';
    const every = Number(SUB_EDIT.interval && SUB_EDIT.interval.every);
    if (!every || every < 1 || every !== Math.floor(every)) SUB_ERRORS.every = 'Interval must be at least 1.';
    const unit = SUB_EDIT.interval && SUB_EDIT.interval.unit;
    if (['week', 'month', 'year'].indexOf(unit) < 0) SUB_ERRORS.unit = 'Select week, month, or year.';
    const dtype = SUB_EDIT.discount && SUB_EDIT.discount.type;
    if (dtype !== 'percent' && dtype !== 'fixed') SUB_ERRORS.dtype = 'Select a discount type.';
    const rawDisc = SUB_EDIT.discount && SUB_EDIT.discount.value;
    const dval = Number(rawDisc);
    if (rawDisc === '' || rawDisc == null || isNaN(dval) || dval <= 0) SUB_ERRORS.dval = 'Enter a discount greater than 0.';
    else if (dtype === 'percent' && dval > 100) SUB_ERRORS.dval = 'Percentage discount cannot exceed 100.';
    return !Object.keys(SUB_ERRORS).length;
  }

  function renderSubscriptionEditor(plan) {
    const isNew = !plan;
    const readonly = !!(plan && !isLocalPlan(plan));
    const seed = !plan ? consumeBundleSubPrefill() : null;
    if (!SUB_EDIT || SUB_EDIT_KEY !== (plan ? planKey(plan) : 'new') || seed) {
      const base = plan ? JSON.parse(JSON.stringify(plan)) : blankSubscription();
      if (seed) {
        base.product = String(seed.product || '').trim();
        base.productId = seed.productId ? String(seed.productId) : '';
        base.image = seed.image || '';
        base.itemType = 'bundle';
        base.bundleId = seed.bundleId || '';
        if (seed.tierIndex != null && seed.tierIndex !== '') base.tierIndex = Number(seed.tierIndex) || 0;
      }
      SUB_EDIT = normalizeSubscriptionEdit(base);
      if (seed) applySelectedTier(SUB_EDIT, seed.tierIndex != null && seed.tierIndex !== '' ? Number(seed.tierIndex) || 0 : (SUB_EDIT.tierIndex || 0));
      SUB_EDIT_KEY = plan ? planKey(plan) : 'new';
      SUB_ERRORS = {};
      SUB_PREVIEW_MODE = 'sub';
      SUB_EDIT_BACKUP = JSON.parse(JSON.stringify(SUB_EDIT));
      SUB_EDIT_ORIGIN = subscriptionSnapshot();
    } else {
      normalizeSubscriptionEdit(SUB_EDIT);
    }
    const p = SUB_EDIT;
    const title = isNew ? 'Add subscription' : (p.name || 'Subscription');
    const saveText = isNew ? 'Add subscription' : 'Save';
    const bun = activeBundleFor(p.product, p.productId);
    const isBun = !!(bun || p.itemType === 'bundle');
    const tiers = bundleTiersForEdit(p);
    const errCls = (on) => on ? ' has-error' : '';
    const label = (t, req) => '<div class="ctrl-label" style="text-transform:none;margin-bottom:6px">' + t + (req ? ' <span style="color:var(--err)">*</span>' : '') + '</div>';
    const card = (titleText, inner) => '<div class="panel card-pad mb-4"><div class="flex items-center justify-between mb-3"><div class="card-title">' + titleText + '</div></div>' + inner + '</div>';
    const unitOpt = ['week', 'month', 'year'].map((u) => {
      const every = Number(p.interval && p.interval.every) || 1;
      return '<option value="' + u + '"' + ((p.interval && p.interval.unit) === u ? ' selected' : '') + '>' + u + (every === 1 ? '' : 's') + '</option>';
    }).join('');
    const pdpUrl = storefrontProductUrl(p.product);
    const itemRow = (p.product)
      ? '<div style="display:flex;align-items:center;gap:12px;border:1px solid var(--hair);border-radius:8px;padding:12px">' +
          '<span class="sub-ck-img" style="width:40px;height:40px">' + (p.product ? '<img src="' + esc(imgAt(subProductImage(p.product, p.image), 160)) + '" alt="" />' : '') + '</span>' +
          '<div style="flex:1;min-width:0">' +
            '<div class="flex items-center" style="gap:8px;min-width:0">' +
              '<div style="font-size:13.5px;color:var(--ink);font-weight:500;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(isBun ? ((bun && bun.name) || p.product) : p.product) + '</div>' +
              (pdpUrl
                ? '<a class="bn-pdp-link" href="' + esc(pdpUrl) + '" target="_blank" rel="noopener noreferrer" title="Opens this product on your Shopify store.">View product page' + I.external + '</a>'
                : '') +
            '</div>' +
            (isBun
              ? '<div style="font-size:12px;margin-top:3px"><span class="pill pill-blue" style="font-size:10px">Sold as a bundle</span></div>'
              : '') + '</div>' +
          (readonly ? '' : '<button class="btn btn-default" data-act="clear-item">Clear selected product</button>') +
        '</div>'
      : '<div class="pick-box' + errCls(SUB_ERRORS.product) + '" style="display:flex;align-items:center;gap:10px;border:1px dashed var(--ctl);border-radius:8px;padding:14px">' +
          '<span class="muted" style="flex:1;min-width:0;font-size:13.5px">No product selected</span>' +
          (readonly ? '' : '<button class="btn btn-default" data-act="pick-product">Add product</button>') +
        '</div>';
    const tierSel = (isBun && tiers.length > 1)
      ? '<div style="margin-top:12px">' + label('Subscribed tier') +
          '<div style="display:flex;flex-direction:column;gap:8px" id="pl-tiers">' +
          tiers.map((t, i) => {
            const on = resolvedTierIndex(p, 0) === i;
            return '<label data-ptier="' + i + '" style="display:flex;align-items:center;gap:10px;border:1.5px solid ' + (on ? 'var(--brand)' : 'var(--hair)') + ';border-radius:8px;padding:9px 11px;cursor:pointer">' +
              '<input type="radio" name="pl-tier"' + (on ? ' checked' : '') + ' style="accent-color:var(--brand);width:15px;height:15px;pointer-events:none;flex:none" />' +
              '<span style="flex:1;font-size:13px;font-weight:500">' + (esc(t.title) || (t.qty + ' PCS')) + (t.tag ? ' <span class="pill pill-blue" style="font-size:10px">' + esc(t.tag) + '</span>' : '') + '</span>' +
              '<span style="font-weight:700;font-size:13px">' + subMoney(t.price) + (t.compareAt ? ' <s class="muted" style="font-weight:400;font-size:11px">' + subMoney(t.compareAt) + '</s>' : '') + '</span></label>';
          }).join('') + '</div></div>'
      : '';
    const dtype = (p.discount && p.discount.type) || 'percent';
    const styleNames = { radio: 'Radio list', buttons: 'Buttons', bordered: 'Bordered', pills: 'Pills', autoship: 'Subscribe CTA' };
    const styleThumb = (key) => {
      const on = (p.widgetStyle || 'radio') === key;
      return '<div data-pstyle="' + key + '" style="cursor:pointer;border:1.5px solid ' + (on ? 'var(--brand)' : 'var(--ctl)') + ';border-radius:8px;padding:16px 14px 14px;position:relative;background:#fff">' +
        (on ? '<span style="position:absolute;top:8px;right:10px;color:var(--brand);font-size:12px">●</span>' : '') +
        '<div style="height:48px;display:flex;align-items:center;justify-content:center">' + styleGlyph(key) + '</div>' +
        '<div style="font-size:12.5px;color:var(--ink);margin-top:10px;text-align:center;font-weight:500">' + styleNames[key] + '</div></div>';
    };
    const statusRadios = ['active', 'draft'].map((s) => '<label class="flex items-center gap-2" style="cursor:pointer;font-size:13.5px;color:var(--ink)"><input type="radio" name="pl-status" class="pl-statusr" value="' + s + '"' + ((p.status || 'active') === s ? ' checked' : '') + (readonly ? ' disabled' : '') + ' style="width:16px;height:16px;accent-color:var(--brand);cursor:pointer" /> ' + (s === 'active' ? 'Activated' : 'Deactivated') + '</label>').join('');
    paint(
      '<style>' + SUB_STYLES + '</style>' +
      (!readonly && window.UI && window.UI.unsavedBar ? window.UI.unsavedBar({ show: false, saveLabel: isNew ? 'Add' : 'Save' }) : '') +
      '<div class="detail-wrap">' +
        '<div class="flex items-center justify-between mb-6"><div class="flex items-center gap-2">' +
          '<a class="back-btn" href="#/subscriptions" title="Back">' + I.chevL + '</a>' +
          '<span class="page-title">' + title + '</span>' + (isNew ? '' : ' <span class="pill ' + ((p.status || 'active') === 'draft' ? 'pill-gray' : 'pill-green') + '">' + ((p.status || 'active') === 'draft' ? 'Deactivated' : 'Activated') + '</span>') +
        '</div>' + (isNew ? '' : '<span class="muted" style="font-size:13px">Subscription ID：' + esc(planKey(p) || SUB_EDIT_KEY) + '</span>') + '</div>' +
        '<div class="detail-cols" style="max-width:1220px"><div class="detail-main">' +
          card('Plan name',
            '<input class="input' + errCls(SUB_ERRORS.name) + '" id="pl-name" value="' + esc(p.name || '') + '" placeholder="e.g. Coffee Club — Monthly" maxlength="255"' + (readonly ? ' disabled' : '') + ' />' + subFieldErr(SUB_ERRORS.name)) +
          card('Product',
            itemRow + tierSel + subFieldErr(SUB_ERRORS.product) +
            (showsForceSubscription(p)
              ? '<div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--hair)">' +
                  '<div class="flex items-center justify-between" style="gap:12px">' +
                    '<div style="font-size:13.5px;font-weight:600;color:var(--ink)">Force subscription</div>' +
                    '<span class="bn-sw' + (p.forceSubscription ? ' on' : '') + (readonly ? ' is-disabled' : '') + '" data-act="force-sub" role="switch" aria-checked="' + (p.forceSubscription ? 'true' : 'false') + '"' + (readonly ? ' aria-disabled="true"' : '') + '></span>' +
                  '</div>' +
                  '<div class="muted" style="font-size:12px;margin-top:8px;line-height:1.5">When on, checkout uses this plan even if the shopper did not check Subscribe on the product page.</div>' +
                  '<div class="flex items-center justify-between" style="gap:12px;margin-top:16px">' +
                    '<div style="font-size:13.5px;font-weight:600;color:var(--ink)">Show delivery details</div>' +
                    '<span class="bn-sw' + (showsDeliveryDetails(p) ? ' on' : '') + (readonly ? ' is-disabled' : '') + '" data-act="show-deal" role="switch" aria-checked="' + (showsDeliveryDetails(p) ? 'true' : 'false') + '"' + (readonly ? ' aria-disabled="true"' : '') + '></span>' +
                  '</div>' +
                  '<div class="muted" style="font-size:12px;margin-top:8px;line-height:1.5">When on, checkout shows the delivery interval and savings under the product.</div>' +
                '</div>'
              : '<div class="muted" style="font-size:12px;margin-top:8px">Subscribe &amp; Save offers one product or bundle on a recurring schedule. Customers pick one-time or subscribe on its product page.</div>')) +
          card('Billing',
            '<div class="pl-bill">' +
              '<div>' + label('Bill every') + '<div style="display:flex;gap:8px">' + subNumInput('pl-every', (p.interval && p.interval.every) || 1, { min: 1, w: '92px', placeholder: 'e.g. 1' }) + '<select class="input" id="pl-unit" style="flex:1;min-width:0"' + (readonly ? ' disabled' : '') + '>' + unitOpt + '</select></div>' + subFieldErr(SUB_ERRORS.every) + '</div>' +
              '<div>' + label('One-time price') + '<div class="input" id="pl-onetime" style="display:flex;align-items:center;background:var(--panel);color:var(--ink)">' + (oneTimePriceOf(p) != null ? subMoney(oneTimePriceOf(p)) : '<span class="muted">—</span>') + '</div><div class="muted" style="font-size:11px;margin-top:5px">' + (isBun ? 'From the selected bundle tier' : 'From the product') + '</div></div>' +
              '<div>' + label('Subscription discount') +
                '<div class="pl-disc-row">' +
                  '<div class="pl-dttog">' +
                    '<button type="button" class="pl-dtbtn" data-dt="percent" style="' + (dtype !== 'fixed' ? 'background:var(--brand);color:#fff' : 'background:#fff;color:var(--ink)') + '">Percentage off</button>' +
                    '<button type="button" class="pl-dtbtn" data-dt="fixed" style="border-left:1px solid var(--ctl);' + (dtype === 'fixed' ? 'background:var(--brand);color:#fff' : 'background:#fff;color:var(--ink)') + '">Fixed amount</button>' +
                  '</div>' +
                  '<div class="pl-discbox' + errCls(SUB_ERRORS.dval) + '">' +
                    '<span class="pl-disc-affix is-pre' + (dtype === 'fixed' ? '' : ' is-off') + '">$</span>' +
                    '<input id="pl-discval" type="number" min="0.01" step="' + (dtype === 'fixed' ? '0.01' : '1') + '" value="' + esc((p.discount && p.discount.value) || 0) + '" placeholder="e.g. 10" style="flex:1;border:none;outline:none;padding:0 10px;font-size:13px;min-width:0"' + (readonly ? ' disabled' : '') + ' />' +
                    '<span class="pl-disc-affix is-suf' + (dtype !== 'fixed' ? '' : ' is-off') + '">%</span>' +
                  '</div>' +
                '</div>' + subFieldErr(SUB_ERRORS.dval) + '</div>' +
              '<div>' + label('Recurring price') + '<div class="input" id="pl-recurring" style="display:flex;align-items:center;background:var(--panel);font-weight:600">' + recurringDisplay(p) + '</div></div>' +
            '</div>') +
          card('Commitment',
            label('Minimum cycles') + subNumInput('pl-min', p.minCycles || 0, { min: 0, w: '220px', placeholder: 'e.g. 0' }) +
            '<div class="muted" style="font-size:11.5px;margin-top:6px">Customers can\'t cancel before this many charges. 0 = cancel anytime.</div>') +
          (isBun ? card('Storefront style',
            '<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px" id="pl-styles">' + ['radio', 'buttons', 'bordered', 'pills', 'autoship'].map(styleThumb).join('') + '</div>' +
            '<div class="muted" style="font-size:12px;margin-top:12px">How the Subscribe &amp; Save options look on this product\'s page.</div>') : '') +
          '<div class="flex items-center mt-1">' +
            (!readonly && !isNew ? '<button class="btn btn-default" data-act="delete" style="color:var(--err);border-color:#f3c4ba">Delete subscription</button>' : '<span></span>') +
            (readonly ? '' : '<button class="btn btn-primary" data-act="save" style="margin-left:auto">' + saveText + '</button>') +
          '</div>' +
        '</div><div class="detail-rail bc-sticky-rail" style="width:400px;flex:0 0 400px">' +
          card('Status', '<div style="display:flex;flex-direction:column;gap:11px;padding:2px 0">' + statusRadios +
            '<div class="muted" style="font-size:12px;line-height:1.45;padding-top:2px">One product can have only one active subscription plan on the storefront. Draft/deactivated plans can be kept.</div></div>') +
          card('Preview', '<div id="pl-preview">' + planPreviewHtml(p) + '</div>') +
        '</div></div>' +
      '</div>',
      'full'
    );
    const refreshPreview = () => {
      collectSubscriptionForm();
      const rec = root.querySelector('#pl-recurring');
      if (rec) rec.innerHTML = recurringDisplay(SUB_EDIT);
      const ot = root.querySelector('#pl-onetime');
      if (ot) ot.innerHTML = oneTimePriceOf(SUB_EDIT) != null ? subMoney(oneTimePriceOf(SUB_EDIT)) : '<span class="muted">—</span>';
      const box = root.querySelector('#pl-preview');
      if (box) { box.innerHTML = planPreviewHtml(SUB_EDIT); wirePreviewInner(); }
      if (window.I18N && window.I18N.apply) window.I18N.apply(root);
      syncSubscriptionUnsaved();
    };
    function wirePreviewInner() {
      root.querySelectorAll('#pl-preview [data-buymode]').forEach((el) => {
        el.onclick = () => { SUB_PREVIEW_MODE = el.getAttribute('data-buymode'); refreshPreview(); };
      });
      root.querySelectorAll('#pl-preview [data-ptier]').forEach((el) => {
        el.onclick = () => { applySelectedTier(SUB_EDIT, Number(el.getAttribute('data-ptier'))); renderSubscriptionEditor(plan); };
      });
    }
    wirePreviewInner();
    if (!readonly) {
      const nameEl = root.querySelector('#pl-name');
      if (nameEl) nameEl.oninput = () => { SUB_EDIT.name = nameEl.value; if (nameEl.value.trim()) clearSubMarkedError('name', nameEl); syncSubscriptionUnsaved(); };
      const everyEl = root.querySelector('#pl-every');
      if (everyEl) everyEl.oninput = () => { SUB_EDIT.interval.every = Number(everyEl.value || 0); if (Number(everyEl.value) >= 1) clearSubMarkedError('every', everyEl); refreshPreview(); };
      const unitEl = root.querySelector('#pl-unit');
      if (unitEl) unitEl.onchange = () => { SUB_EDIT.interval.unit = unitEl.value; refreshPreview(); };
      const dvalEl = root.querySelector('#pl-discval');
      if (dvalEl) dvalEl.oninput = () => {
        const raw = dvalEl.value;
        let d = raw === '' ? '' : Number(raw);
        if (d !== '' && !isNaN(d) && SUB_EDIT.discount.type !== 'fixed' && d > 100) d = 100;
        SUB_EDIT.discount.value = d;
        if (d !== '' && !isNaN(d) && d > 0) clearSubMarkedError('dval', dvalEl, dvalEl.closest('.pl-discbox'));
        refreshPreview();
      };
      const minEl = root.querySelector('#pl-min');
      if (minEl) minEl.oninput = () => { SUB_EDIT.minCycles = Number(minEl.value || 0); syncSubscriptionUnsaved(); };
      root.querySelectorAll('.pl-statusr').forEach((r) => r.onchange = () => { SUB_EDIT.status = r.value; syncSubscriptionUnsaved(); });
      root.querySelectorAll('.pl-dtbtn').forEach((b) => b.onclick = () => {
        collectSubscriptionForm();
        SUB_EDIT.discount.type = b.getAttribute('data-dt');
        renderSubscriptionEditor(plan);
      });
      root.querySelectorAll('.bn-nup, .bn-ndn').forEach((b) => b.onclick = () => {
        const inp = b.closest('.bn-num').querySelector('input');
        const step = Number(inp.step) || 1;
        const mn = inp.getAttribute('min');
        let v = (Number(inp.value) || 0) + (b.classList.contains('bn-nup') ? step : -step);
        if (mn !== null) v = Math.max(Number(mn), v);
        inp.value = (String(step).indexOf('.') >= 0) ? v.toFixed(2) : v;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      });
      root.querySelectorAll('#pl-styles [data-pstyle]').forEach((c) => c.onclick = () => {
        SUB_EDIT.widgetStyle = c.getAttribute('data-pstyle');
        renderSubscriptionEditor(plan);
      });
      root.querySelectorAll('#pl-tiers [data-ptier]').forEach((el) => el.onclick = () => {
        applySelectedTier(SUB_EDIT, Number(el.getAttribute('data-ptier')));
        renderSubscriptionEditor(plan);
      });
    }
    const pick = root.querySelector('[data-act="pick-product"]');
    if (pick) pick.onclick = () => {
      if (!window.UI || !window.UI.productPicker) { toast('Product picker is not available'); return; }
      window.UI.productPicker({
        multiple: false,
        selected: SUB_EDIT.product ? [SUB_EDIT.product] : [],
        onConfirm: (picked) => {
          collectSubscriptionForm();
          const prod = picked[0];
          SUB_EDIT.product = prod ? prod.name : '';
          SUB_EDIT.productSku = prod && prod.sku ? prod.sku : '';
          SUB_EDIT.productId = prod && prod.id ? String(prod.id) : '';
          SUB_EDIT.image = (prod && prod.image) || subProductImage(SUB_EDIT.product);
          const found = activeBundleFor(SUB_EDIT.product, SUB_EDIT.productId);
          if (found) {
            SUB_EDIT.itemType = 'bundle';
            SUB_EDIT.bundleId = found.id;
            applySelectedTier(SUB_EDIT, found.defaultTier != null ? found.defaultTier : 0);
          } else {
            SUB_EDIT.itemType = 'product';
            SUB_EDIT.bundleId = '';
            SUB_EDIT.tierIndex = 0;
            SUB_EDIT.catalogPrice = (prod && prod.price) || SUB_CATALOG[SUB_EDIT.product] || '';
          }
          if (SUB_EDIT.product) delete SUB_ERRORS.product;
          renderSubscriptionEditor(plan);
        },
      });
    };
    const forceSw = root.querySelector('[data-act="force-sub"]');
    if (forceSw && !readonly) {
      forceSw.onclick = () => {
        SUB_EDIT.forceSubscription = !SUB_EDIT.forceSubscription;
        forceSw.classList.toggle('on', !!SUB_EDIT.forceSubscription);
        forceSw.setAttribute('aria-checked', SUB_EDIT.forceSubscription ? 'true' : 'false');
        syncSubscriptionUnsaved();
      };
    }
    const dealSw = root.querySelector('[data-act="show-deal"]');
    if (dealSw && !readonly) {
      dealSw.onclick = () => {
        SUB_EDIT.showDeliveryDetails = !showsDeliveryDetails(SUB_EDIT);
        dealSw.classList.toggle('on', showsDeliveryDetails(SUB_EDIT));
        dealSw.setAttribute('aria-checked', showsDeliveryDetails(SUB_EDIT) ? 'true' : 'false');
        refreshPreview();
      };
    }
    const clr = root.querySelector('[data-act="clear-item"]');
    if (clr) clr.onclick = () => {
      collectSubscriptionForm();
      SUB_EDIT.product = '';
      SUB_EDIT.productSku = '';
      SUB_EDIT.productId = '';
      SUB_EDIT.image = '';
      SUB_EDIT.catalogPrice = '';
      SUB_EDIT.itemType = '';
      SUB_EDIT.bundleId = '';
      SUB_EDIT.tierIndex = 0;
      renderSubscriptionEditor(plan);
    };
    const saveSubscription = () => {
      collectSubscriptionForm();
      if (!validateSubscription()) { renderSubscriptionEditor(plan); scrollToFirstSubscriptionError(); return; }
      const commit = () => {
        const saved = {
          key: SUB_EDIT_KEY === 'new' ? nextLocalKey() : SUB_EDIT.key || SUB_EDIT_KEY,
          id: SUB_EDIT.id && SUB_EDIT_KEY !== 'new' ? SUB_EDIT.id : (SUB_EDIT_KEY === 'new' ? nextLocalKey() : SUB_EDIT.id),
          origin: 'bestcheckout',
          visibility: showsOnProductPage(Object.assign({}, SUB_EDIT, { status: SUB_EDIT.status === 'draft' ? 'draft' : 'active' })) ? 'pdp' : 'checkout',
          status: SUB_EDIT.status === 'draft' ? 'draft' : 'active',
          name: String(SUB_EDIT.name || '').trim(),
          product: String(SUB_EDIT.product || '').trim(),
          productSku: SUB_EDIT.productSku || '',
          productId: SUB_EDIT.productId || '',
          image: SUB_EDIT.image || subProductImage(SUB_EDIT.product),
          catalogPrice: oneTimePriceOf(SUB_EDIT),
          itemType: SUB_EDIT.itemType || '',
          bundleId: SUB_EDIT.bundleId || '',
          tierIndex: Number(SUB_EDIT.tierIndex || 0),
          minCycles: Number(SUB_EDIT.minCycles || 0),
          widgetStyle: SUB_EDIT.widgetStyle || 'radio',
          forceSubscription: !!(showsForceSubscription(SUB_EDIT) && SUB_EDIT.forceSubscription),
          showDeliveryDetails: SUB_EDIT.showDeliveryDetails !== false,
          interval: { every: Number(SUB_EDIT.interval.every), unit: SUB_EDIT.interval.unit },
          discount: { type: SUB_EDIT.discount.type, value: Number(SUB_EDIT.discount.value) },
          sourceApp: 'BestCheckout',
          mapping: 'local',
          mappingNote: visibilityNote(SUB_EDIT),
          createdAt: SUB_EDIT.createdAt || '2026-09-05',
        };
        if (SUB_EDIT_KEY === 'new') saved.id = saved.key;
        if (saved.status === 'active') deactivateActivePlanSiblings(saved);
        const list = subscriptionState().sellingPlans;
        const idx = list.findIndex((row) => planKey(row) === saved.key);
        if (idx >= 0) list[idx] = saved;
        else list.unshift(saved);
        resetSubscriptionEditor();
        toast('Saved');
        location.hash = '#/subscriptions';
      };
      if (SUB_EDIT.status !== 'draft') {
        const conflict = activePlanSiblingOf(SUB_EDIT);
        if (conflict) {
          window.UI.confirm({
            title: 'Replace current active plan?',
            content: planProductName(SUB_EDIT) + ' already has an active subscription plan: ' + (conflict.name || conflict.id) + '. Activating ' + (SUB_EDIT.name || 'this plan') + ' will deactivate the current active plan.',
            okText: 'Replace and activate',
            onOk: commit,
          });
          return;
        }
      }
      commit();
    };
    const saveBtn = root.querySelector('[data-act="save"]');
    if (saveBtn) saveBtn.onclick = saveSubscription;
    const saveBar = root.querySelector('[data-act="save-bar"]');
    if (saveBar) saveBar.onclick = saveSubscription;
    const discard = root.querySelector('[data-act="discard"]');
    if (discard) discard.onclick = () => {
      if (!SUB_EDIT_BACKUP) return;
      SUB_EDIT = JSON.parse(JSON.stringify(SUB_EDIT_BACKUP));
      SUB_ERRORS = {};
      renderSubscriptionEditor(plan);
    };
    const del = root.querySelector('[data-act="delete"]');
    if (del) del.onclick = () => window.UI.confirm({
      title: 'Delete subscription',
      content: 'Delete this subscription? Checkout will stop offering it.',
      okText: 'Delete',
      danger: true,
      onOk: () => {
        subscriptionState().sellingPlans = (subscriptionState().sellingPlans || []).filter((p) => planKey(p) !== SUB_EDIT_KEY);
        resetSubscriptionEditor();
        toast('Deleted');
        location.hash = '#/subscriptions';
      },
    });
    syncSubscriptionUnsaved();
  }

  // Add font — mirrors fontModel.tsx: "Font:" label + Ant Select(mode=multiple) of
  // removable font tags, grey Cancel + orange (#db4015) OK.
  function openAddFontModal() {
    const sel = D.base.store.fonts.slice();
    const chips = () => sel.map((f) =>
      '<span class="ms-tag">' + esc(f) + '<span class="ms-x" data-rm="' + esc(f) + '">&times;</span></span>').join('');
    const ctrl = modal({
      title: 'Add font', width: 400, okText: 'OK',
      okStyle: 'background:#db4015;border-color:#db4015;color:#fff',
      body:
        '<div style="padding:8px 0 0">' +
          '<div class="flex items-center gap-4" style="margin-bottom:24px">' +
            '<span class="text-sm" style="font-weight:500;color:var(--ink);width:48px;flex:none">Font:</span>' +
            '<div class="ms-box" id="ms-box" style="flex:1"></div>' +
          '</div>' +
        '</div>',
      onOk: (m, close) => { close(); toast('Store fonts updated'); },
    });
    const box = ctrl.m.querySelector('#ms-box');
    const paint = () => {
      box.innerHTML = chips() + '<input class="ms-input" placeholder="' + (sel.length ? '' : 'Select') + '" />';
      box.querySelectorAll('[data-rm]').forEach((x) => x.onclick = () => {
        const f = x.getAttribute('data-rm'); const i = sel.indexOf(f); if (i > -1) sel.splice(i, 1); paint();
      });
    };
    paint();
  }
  function openLoginModal(key) {
    const s = D.base.social.find((x) => x.key === key);
    const body =
      '<div class="muted mb-4" style="font-size:13px">' + esc(s.blurb) + '</div>' +
      field('App ID', s.fields.appId, 'Please enter App ID') +
      field('App Secret', s.fields.appSecret, 'Please enter App Secret', { secret: true }) +
      field('Redirect URIs', s.fields.redirectUris, "Please enter Redirect URIs, You can enter your store's homepage URL.");
    modal({ title: s.modalTitle, width: 620, okText: 'Save',
      body, onOk: (m, close) => { close(); toast(s.linked ? 'Edit successfully' : 'Connected successfully'); },
      extraLeft: s.linked ? '<button class="btn" style="background:var(--err);color:#fff" data-disc>Cancel connection</button>' : '',
      onExtra: (m, close) => { close(); toast('Cancelled connection successfully'); } });
  }
  // ===========================================================================
  // TAB 2 — PAYMENTS  ("Payments", centered w-860)
  //   render.tsx: "Card Payments & Express Checkout" card (processor radio +
  //   Airwallex then Stripe rows: logo + method icons + Linked dot + Edit/Link)
  //   then a separate PayPal card. Credentials are entered in modals only.
  // ===========================================================================
  // ---- v2 资源 / 能力 ----
  const PAY_ASSET = 'settings/assets/payments/';
  const payImg = (f, hh, cn) => '<img' + (cn ? ' class="' + cn + '"' : '') + ' src="' + PAY_ASSET + f + '" style="height:' + (hh || 18) + 'px" alt=""/>';
  const PAY_ICON = {
    cards: payImg('visa.svg', 20) + payImg('mastercard.svg', 20) + payImg('amex.svg', 20) + payImg('unionpay.svg', 20),
    applepay: payImg('applepay.svg'), googlepay: payImg('googlepay.svg'), link: payImg('link.svg'),
    amazonpay: payImg('amazonpay.svg?v=20260723amazonpayicon1', 18, 'amazon-pay-icon'), klarna: payImg('klarna.svg'), paypal: payImg('paypal-logo.svg', 16),
    sezzle: payImg('sezzle.svg?v=20261218fit', 18),
  };
  // 各处理方「我们采用的集成方式」下 Express 块实际能出的方式（均已查官方文档核实 2026-06，见 PRD §5.2）。
  // PayPal 的 Cards、Apple Pay、Google Pay 共用同一个收款账户；具体钱包仍由资格条件决定。
  // NMI 的 Apple Pay、Google Pay 不支持订阅和追加扣款，显示在银行卡下方，不进 Express。
  // Oceanpayment 的 Google Pay 与银行卡一样支持支付、订阅、追加扣款和退款，显示在银行卡下方，不进 Express。Apple Pay 尚未对接。
  // Mollie=Components(GooglePay 待确认) / Braintree=Hosted Fields
  const PAY_EXPRESS = {
    stripe: ['applepay', 'googlepay', 'link', 'klarna', 'amazonpay'], airwallex: ['applepay', 'googlepay'],
    paypal_cards: ['applepay', 'googlepay'], adyen: ['applepay', 'googlepay'], checkout: ['applepay', 'googlepay'], mollie: ['applepay'], nmi: [], braintree: ['applepay', 'googlepay'],
    antom: [], oceanpay: [],
    tazapay: [], square: ['applepay', 'googlepay'], poynt: ['applepay', 'googlepay'], whop: [],
  };
  // 显示在银行卡下方、不进 Express Checkout 的钱包。
  // Whop：测试环境写的是「Apple Pay 和 Google Pay 由 Whop 渲染」，按其嵌入式支付表单理解为跟在银行卡一起，待研发确认。
  const PAY_UNDER_CARD = {
    nmi: ['applepay', 'googlepay'],
    oceanpay: ['googlepay'],
    whop: ['applepay', 'googlepay'],
  };
  // Official merchant dashboards. Stripe has a public payment-methods URL; others
  // land on login / dashboard home because payment-method pages need an account context.
  const PAY_DASH = {
    stripe: 'https://dashboard.stripe.com/settings/payment_methods',
    airwallex: 'https://www.airwallex.com/app/login',
    adyen: 'https://ca-live.adyen.com/ca/ca/login.shtml',
    checkout: 'https://dashboard.checkout.com',
    mollie: 'https://my.mollie.com/dashboard/login',
    nmi: 'https://secure.nmi.com/merchants/login.php',
    braintree: 'https://www.braintreegateway.com/login',
    paypal: 'https://developer.paypal.com/dashboard',
    paypal_cards: 'https://developer.paypal.com/dashboard',
    antom: 'https://dashboard.antom.com/',
    oceanpay: 'https://accounts.oceanpayment.com/',
    square: 'https://app.squareup.com/dashboard/',
    tazapay: 'https://dashboard.tazapay.com/signin',
    poynt: 'https://poynt.godaddy.com/settings/business/contact',
    whop: 'https://whop.com/dashboard',
  };
  function pDashLink(key, label) {
    const href = PAY_DASH[key];
    if (!href) return '<span class="lnkico">' + label + '</span>';
    return '<a class="lnkico" href="' + href + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
  }
  // 连接弹窗字段规格（Stripe / Airwallex 字段、文案、Learn more 链接对齐线上 StripeAccount / AirwallexAccount）
  const PAY_FORMS = {
    // Stripe 没有 Mode：测试环境按密钥前缀（pk_test_ / pk_live_）区分。
    stripe: { desc: 'Allows users to pay with Card, Apple Pay, Google Pay, Link, Amazon Pay, and Klarna (where available).', noMode: true,
      fields: [
        { k: 'pub', label: 'Publishable Key', msg: 'Please enter Publishable Key' },
        { k: 'sec', label: 'Secret Key', msg: 'Please enter Secret Key' },
      ] },
    airwallex: { desc: 'Allows users to pay with Visa, Master Card, American Express, Discover, Diners Club, JCB, Apple Pay, Google Pay',
      fields: [
        { k: 'appkey', label: 'App Key', msg: 'Please enter App Key' },
        { k: 'cid', label: 'Client ID', msg: 'Please enter Client ID' },
      ], file: { label: 'Airwallex domain verification file', button: 'Upload ZIP', hint: 'Only .zip files up to 1MB are supported.', accept: '.zip' } },
    paypal: { desc: 'Allows users to pay with Visa, Master Card, American Express, Discover, Diners Club, JCB, Apple Pay, Google Pay', fields: [
      { k: 'cid', label: 'Client ID', msg: 'Please enter Client ID' }, { k: 'sec', label: 'Secret key', msg: 'Please enter Secret key' },
    ], file: { label: 'PayPal domain verification file', button: 'Upload file', accept: '', marginBottom: 16 } },
    adyen: { fields: [
      { k: 'api', label: 'API key', msg: 'Please enter API key' },
      { k: 'ck', label: 'Client key', msg: 'Please enter Client key' },
      { k: 'mer', label: 'Merchant account', msg: 'Please enter Merchant account' },
      { k: 'mapi', label: 'Management API key', msg: 'Please enter Management API key' },
      { k: 'prefix', label: 'Live URL prefix', msg: 'Please enter Live URL prefix', value: '/' },
    ], file: { label: 'Adyen domain verification file', button: 'Upload file', accept: '', marginBottom: 16 },
      afterFile: [{ k: 'gpay', label: 'Google Pay merchant ID', optional: true }] },
    checkout: { fields: [
      { k: 'sec', label: 'Secret key', msg: 'Please enter Secret key' },
      { k: 'pub', label: 'Public key', msg: 'Please enter Public key' },
      { k: 'cid', label: 'Client ID', msg: 'Please enter Client ID' },
      { k: 'chid', label: 'Processing channel ID', optional: true },
    ], file: { label: 'Checkout domain verification file', button: 'Upload file', accept: '', marginBottom: 16 },
      afterFile: [
        { k: 'oauthid', label: 'OAuth client ID', optional: true },
        { k: 'oauthsec', label: 'OAuth client secret', optional: true },
      ], currencies: 'Checkout.com' },
    mollie: { fields: [
      { k: 'api', label: 'API key', msg: 'Please enter API key' },
      { k: 'pid', label: 'Profile ID', msg: 'Please enter Profile ID' },
    ], file: { label: 'Mollie domain verification file', button: 'Upload file', accept: '', marginBottom: 16 }, currencies: 'Mollie' },
    nmi: { desc: 'Allows users to pay with Visa, Mastercard, American Express, Discover, Diners Club, and JCB. Apple Pay and Google Pay appear under Cards. Those wallets do not support subscriptions or additional charges.',
      fields: [
        { k: 'sk', label: 'Security key', msg: 'Please enter Security key' },
        { k: 'tk', label: 'Tokenization key', msg: 'Please enter Tokenization key' },
        { k: 'hook', label: 'Webhook secret', optional: true },
        { k: 'v4', label: 'Merchant V4 API key', optional: true, hint: 'Create a Merchant V4 key under Options > Security Keys in the NMI Merchant Portal. Used to register your checkout domain for Apple Pay.' },
      ],
      file: { label: 'NMI domain verification file', button: 'Upload file', accept: '' }, currencies: 'NMI' },
    braintree: { fields: [
      { k: 'mid', label: 'Merchant ID', msg: 'Please enter Merchant ID' },
      { k: 'pub', label: 'Public key', msg: 'Please enter Public key' },
      { k: 'priv', label: 'Private key', msg: 'Please enter Private key' },
      { k: 'gpay', label: 'Google merchant ID', optional: true },
    ], file: { label: 'Braintree domain verification file', button: 'Upload file', accept: '', marginBottom: 16 } },
    // Klarna 直连：对齐测试环境（Region 单选、Username、Password、supported currencies、Mode）。
    klarna_direct: { fields: [
      { k: 'region', label: 'Region', type: 'radio', store: 'region', options: [{ v: 'eu', label: 'Europe' }, { v: 'na', label: 'North America' }, { v: 'oc', label: 'Oceania' }] },
      { k: 'uid', label: 'Username', msg: 'Please enter Username' },
      { k: 'pwd', label: 'Password', msg: 'Please enter Password' },
    ], currencies: 'Klarna' },
    antom: { desc: 'Allows users to pay with card. Alipay and other wallets from this same account appear by buyer country.',
      fields: [
        { k: 'cid', label: 'Client ID', msg: 'Please enter Client ID' },
        { k: 'priv', label: 'Merchant private key', msg: 'Please enter Merchant private key' },
        { k: 'pub', label: 'Antom public key', msg: 'Please enter Antom public key' },
      ] },
    oceanpay: { desc: 'Allows users to pay with card and Google Pay. Google Pay appears under Cards and supports subscriptions and additional charges. Apple Pay is not integrated.',
      fields: [
        { k: 'cacct', label: 'Card account', msg: 'Please enter Card account' },
        { k: 'cterm', label: 'Card terminal', msg: 'Please enter Card terminal' },
        { k: 'csec', label: 'Card secure code', msg: 'Please enter Card secure code' },
        { k: 'cpub', label: 'Card public key', msg: 'Please enter Card public key' },
        { k: 'gacct', label: 'Google Pay account', optional: true },
        { k: 'gterm', label: 'Google Pay terminal', optional: true },
        { k: 'gsec', label: 'Google Pay secure code', optional: true },
        { k: 'gpub', label: 'Google Pay public key', optional: true },
      ], currencies: 'Oceanpayment' },
    tazapay: { desc: 'Allows users to pay with Visa, Mastercard and local QR methods such as PayNow, PromptPay, QRIS and QR Ph. Tazapay is hidden on subscription checkouts and does not support post-purchase one-click charges.',
      fields: [
        { k: 'key', label: 'API key', msg: 'Please enter API key' },
        { k: 'sec', label: 'API secret', msg: 'Please enter API secret' },
        { k: 'pub', label: 'Public key', msg: 'Please enter Public key' },
        { k: 'hook', label: 'Webhook secret', optional: true },
      ],
      checksTitle: 'Local QR payments',
      checksNote: 'Shown only to buyers in the matching country; they pay in local currency at the Tazapay rate.',
      checks: [
        { k: 'paynow', label: 'PayNow (SGD)' },
        { k: 'promptpay', label: 'PromptPay (THB)' },
        { k: 'qris', label: 'QRIS (IDR) - full refunds only' },
        { k: 'qrph', label: 'QR Ph (PHP) - refunds not supported' },
        { k: 'pix', label: 'PIX (BRL) - requires Tazapay approval' },
        { k: 'upi', label: 'UPI (INR) - full refunds only, requires Tazapay approval' },
      ] },
    square: { desc: 'Allows users to pay with Visa, Mastercard, American Express, Discover, JCB, Apple Pay and Google Pay in your Square location\'s currency. Apple Pay and Google Pay are hidden on subscription checkouts and don\'t support post-purchase one-click charges.',
      fields: [
        { k: 'app', label: 'Application ID', msg: 'Please enter Application ID' },
        { k: 'token', label: 'Access token', msg: 'Please enter Access token', hint: 'Use the access token on the Credentials page of the same application. OAuth tokens are not supported.' },
        { k: 'loc', label: 'Location ID', msg: 'Please enter Location ID', hint: 'Checkout is charged in this location\'s currency.' },
        { k: 'sig', label: 'Webhook signature key', optional: true, hint: 'Filled in automatically after saving. Only paste a key here if you created the webhook yourself.' },
      ],
      file: { label: 'Square domain verification file', button: 'Upload file', hint: 'Upload the domain verification file provided by Square.', accept: '' } },
    poynt: { desc: 'Allows users to pay with Visa, Mastercard, American Express, Discover, Apple Pay and Google Pay through GoDaddy Payments in the merchant currency saved with this account. Apple Pay and Google Pay are hidden on subscription checkouts and don\'t support post-purchase one-click charges.',
      fields: [
        { k: 'app', label: 'Application ID', msg: 'Please enter Application ID', hint: 'Paste the full APPLICATION ID value from GoDaddy Payments > Business Settings > Poynt Collect API Settings (businessId=urn:aid:...).' },
        { k: 'priv', label: 'Private key', msg: 'Please enter Private key', type: 'textarea', hint: 'The private key generated together with the application ID. Checkout is charged in the merchant currency saved with this account.' },
      ],
      file: { label: 'Poynt domain verification file', button: 'Upload file', hint: 'Optional. Leave it empty and the Apple Pay file is fetched from GoDaddy Payments when you save, then shown here; upload one only to override it.', accept: '' },
      modeHint: 'Choose Live for credentials from GoDaddy Payments, including test merchants (their transactions are never charged). Choose Sandbox only for credentials issued in GoDaddy\'s separate OTE environment.',
      modeHintZh: '使用 GoDaddy Payments 的凭证请选正式，包括测试商户（这些交易不会实际扣款）。只有 GoDaddy 单独的 OTE 环境签发的凭证才选沙盒。' },
    // 以下对齐测试环境 2026-12-18 的弹窗：Whop（卡处理方）、Amazon Pay / Sezzle / Shop Pay（独立方式）。
    whop: { desc: 'Allows users to pay with Visa, Mastercard, American Express and other major cards through Whop. Apple Pay and Google Pay are rendered by Whop when the buyer’s device supports them. Subscriptions and post-purchase charges use the saved payment method.',
      fields: [
        { k: 'acct', label: 'Account ID', msg: 'Please enter Account ID', hint: 'Your Whop account ID (biz_...).' },
        { k: 'api', label: 'API key', msg: 'Please enter API key' },
      ], currencies: 'Whop' },
    amazonpay: { desc: 'Amazon Pay with your own merchant account. Runs alongside the card processor: Buy Now in Express checkout (hidden for subscriptions) and Amazon Pay under the card option, which also supports subscriptions and post-purchase one-click charges.',
      fields: [
        { k: 'region', label: 'Region', type: 'radio', store: 'region',
          options: [{ v: 'na', label: 'United States' }, { v: 'eu', label: 'Europe' }, { v: 'uk', label: 'United Kingdom' }, { v: 'jp', label: 'Japan' }],
          hint: 'Region of your Amazon Pay merchant account. By default Amazon Pay charges only in the ledger currency (US: USD, EU: EUR, UK: GBP, JP: JPY). EU and UK accounts can also charge AUD, CHF, DKK, EUR, GBP, HKD, JPY, NOK, NZD, SEK, USD or ZAR via multi-currency in the payment list (the express Buy Now button stays in the ledger currency); for these currencies buyers can pay only with Visa or Mastercard. Amazon Pay is hidden when the account cannot charge in the order currency.' },
        { k: 'mid', label: 'Merchant ID', msg: 'Please enter Merchant ID', hint: 'Seller Central > Integration > Integration Central.' },
        { k: 'store', label: 'Store ID', msg: 'Please enter Store ID', hint: 'Integration Central > Client ID/Store ID (amzn1.application-oa2-client...).' },
        { k: 'pkid', label: 'Public key ID', msg: 'Please enter Public key ID', hint: 'Integration Central > API keys. Must match the Mode below when it starts with SANDBOX- or LIVE-.' },
        { k: 'priv', label: 'Private key', msg: 'Please enter Private key', type: 'textarea', hint: 'The private key file downloaded when the API key was created (PEM).' },
      ] },
    sezzle: { desc: 'Buy now, pay later on the merchant’s own Sezzle account. The Sezzle button appears in Express checkout for USD and CAD orders. Subscriptions and post-purchase charges use pay in full after the buyer tokenizes.',
      fields: [
        { k: 'pub', label: 'Public key', msg: 'Please enter Public key', hint: 'Sezzle Merchant Dashboard → Settings → API Keys.' },
        { k: 'priv', label: 'Private key', msg: 'Please enter Private key' },
      ] },
    // Shop Pay 没有 Mode。
    shoppay: { desc: 'Shop Pay wallet via a dedicated Shopify Wallet store. Runs alongside the card processor and is hidden on subscription checkouts.', noMode: true,
      fields: [
        { k: 'domain', label: 'Wallet store domain', msg: 'Please enter Wallet store domain' },
        { k: 'cid', label: 'Shop Pay client ID', msg: 'Please enter Shop Pay client ID' },
        { k: 'sf', label: 'Storefront API', msg: 'Please enter Storefront API' },
        { k: 'admin', label: 'Admin API', msg: 'Please enter Admin API' },
      ] },
  };
  // Amazon Pay 账本币种与 EU / UK 账户在支付列表里可收的多币种（来自测试环境 Region 说明）。
  const AMAZON_LEDGER = { na: 'USD', eu: 'EUR', uk: 'GBP', jp: 'JPY' };
  const AMAZON_MULTI = ['AUD', 'CHF', 'DKK', 'EUR', 'GBP', 'HKD', 'JPY', 'NOK', 'NZD', 'SEK', 'USD', 'ZAR'];
  const AMAZON_REGION = { na: ['United States', '美国'], eu: ['Europe', '欧洲'], uk: ['United Kingdom', '英国'], jp: ['Japan', '日本'] };
  const SEZZLE_CCY = ['USD', 'CAD'];

  const ppCapKey = (id) => ({ applepay: 'applePay', googlepay: 'googlePay' }[id] || id);
  function ppCap(id) { return (D.payments.paypal.capabilities || {})[ppCapKey(id)] || 'unavailable'; }
  function pPaypalExpress() {
    return PAY_EXPRESS.paypal_cards.filter((id) => ppCap(id) === 'enabled');
  }
  function pExpressFor(processor) {
    if (!processor) return [];
    return processor.key === 'paypal_cards' ? pPaypalExpress().slice() : (PAY_EXPRESS[processor.key] || []).slice();
  }
  function pUnderCard(processor) {
    if (!processor) return [];
    return (PAY_UNDER_CARD[processor.key] || []).slice();
  }
  // PayPal reuses the connected PayPal account for Card Fields and eligible Express wallets.
  // Chip order follows live admin. Keys not in this list (Antom) sort after Whop,
  // which is the last chip on the live row.
  const PAY_CHIP_ORDER = ['airwallex', 'stripe', 'paypal_cards', 'adyen', 'checkout', 'nmi', 'braintree', 'mollie', 'oceanpay', 'tazapay', 'square', 'poynt', 'whop'];
  function pL(en, zh) { return (window.I18N && window.I18N.lang === 'zh') ? zh : en; }
  function pModeLocale(en, zh) { return pL(en, zh); }
  // Copy that is already chosen by language at render time. i18n-skip keeps the dictionary off it.
  const T = (en, zh) => '<span class="i18n-skip">' + esc(pL(en, zh)) + '</span>';
  const pRank = (key) => { const i = PAY_CHIP_ORDER.indexOf(key); return i < 0 ? PAY_CHIP_ORDER.length : i; };
  const pInst = (key) => D.payments.processors.find((p) => p.key === key) || null;
  const pMoney = (n) => '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
  // Institutions whose logo is a square mark, not a wordmark: the chip adds the account name.
  const PAY_MARK = { tazapay: 'tazapay-mark.png' };
  const pLogo = (p, hh) => p.logo
    ? payImg(p.logo, hh || 20)
    : (PAY_MARK[p.key] ? payImg(PAY_MARK[p.key], hh || 20) : '<span class="pm-mono i18n-skip">' + esc(p.name) + '</span>');
  function pMethPill(connected) {
    if (!connected) return '<span class="pill pill-gray"><span class="dot"></span>Not connected</span>';
    return '<span class="pill pill-green"><span class="dot"></span>Connected</span>';
  }

  // ---------------------------------------------------------------------------
  // Card accounts
  //   An institution (Stripe, Airwallex …) can hold several accounts, for example
  //   Stripe US and Stripe EU. Each account has its own credentials and caps.
  //   A cap belongs to the account, not to a payment method: once a daily or
  //   monthly cap is reached, the account stops taking new checkouts for every
  //   method it provides. Upsells on an approved order and renewals stay on it.
  // ---------------------------------------------------------------------------
  function pEnsurePayData() {
    const P = D.payments;
    if (!P.accounts) {
      P.accounts = P.processors.filter((p) => p.connected).map((p) => ({
        id: 'acc_' + p.key, key: p.key, name: p.name, mode: p.mode || 'live',
        qrMethods: (p.qrMethods || []).slice(), domainFile: p.domainFile,
        dailyCap: null, cap: null, todayVolume: 0, monthVolume: 0,
      }));
    }
    P.accounts.forEach((a) => { const inst = pInst(a.key); a.logo = inst ? inst.logo : a.logo; });
    if (!P.routing) {
      const first = P.cardProcessor === 'paypal_cards' ? 'paypal_cards' : ((P.accounts.find((a) => a.key === P.cardProcessor) || {}).id);
      P.routing = { previewCountry: 'United States', default: { mode: 'priority', members: first ? [{ accountId: first, weight: 100 }] : [] }, overrides: [] };
    }
    if (!P.localQr) P.localQr = {};
    if (!P.shopPay || typeof P.shopPay.connected !== 'boolean') P.shopPay = { connected: false };
    if (!P.amazonPay) P.amazonPay = { connected: false, region: 'na', mode: 'live' };
    if (!P.sezzle) P.sezzle = { connected: false, mode: 'live' };
    pPruneRoutes();
  }
  function pPaypalCards() {
    const pp = D.payments.paypal;
    if (!pp.connected || (pp.capabilities || {}).cards !== 'enabled') return null;
    return {
      id: 'paypal_cards', key: 'paypal_cards', name: 'PayPal', logo: 'paypal-logo.svg', accountKey: 'paypal',
      mode: pp.mode || 'live', dailyCap: pp.dailyCap, cap: pp.cap, todayVolume: pp.todayVolume, monthVolume: pp.monthVolume,
    };
  }
  // Stable sort keeps the order accounts were added within one institution.
  function pCardAccts() {
    const list = (D.payments.accounts || []).slice();
    const pc = pPaypalCards();
    if (pc) list.unshift(pc);   // the main PayPal account sorts before PayPal 2
    return list.map((a, i) => ({ a, i })).sort((x, y) => (pRank(x.a.key) - pRank(y.a.key)) || (x.i - y.i)).map((x) => x.a);
  }
  function pAcct(id) { return pCardAccts().find((a) => a.id === id) || null; }
  function pInstCount(key) { return (D.payments.accounts || []).filter((x) => x.key === key).length + (key === 'paypal_cards' && pPaypalCards() ? 1 : 0); }
  // An extra PayPal account (PayPal 2 …) takes cards and also brings its own PayPal button and Venmo.
  const pIsExtraPaypal = (a) => !!a && a.key === 'paypal_cards' && a.id !== 'paypal_cards';
  const pInstName = (key) => { const inst = pInst(key); return inst ? inst.name : (key === 'paypal_cards' ? 'PayPal' : key); };
  function pAcctChip(a, hh) {
    const inst = pInst(a.key);
    // The main PayPal account is the PayPal logo alone; extra PayPal accounts add their name.
    const showName = a.key === 'paypal_cards' ? a.name !== 'PayPal' : (!!PAY_MARK[a.key] || (inst && a.name !== inst.name) || pInstCount(a.key) > 1);
    return pLogo(a, hh || 15) + (showName && (a.logo || PAY_MARK[a.key]) ? '<span class="acct-nm i18n-skip">' + esc(a.name) + '</span>' : '');
  }

  // '' when the account can take a new checkout. Sandbox accounts never take live checkouts.
  function pCapWhy(a) {
    if (!a) return 'missing';
    if (a.mode === 'sandbox') return 'sandbox';
    if (a.dailyCap != null && (Number(a.todayVolume) || 0) >= a.dailyCap) return 'daily';
    if (a.cap != null && (Number(a.monthVolume) || 0) >= a.cap) return 'monthly';
    return '';
  }
  // compact: only "cap reached", "near cap" or "sandbox", for one-line route summaries.
  function pStateTag(a, compact) {
    const why = pCapWhy(a);
    if (why === 'daily') return '<span class="rt-tag red i18n-skip">' + esc(pL('Daily cap reached', '日额度已满')) + '</span>';
    if (why === 'monthly') return '<span class="rt-tag red i18n-skip">' + esc(pL('Monthly cap reached', '月额度已满')) + '</span>';
    if (why === 'sandbox') return '<span class="rt-tag gray i18n-skip">' + esc(pL('Sandbox', '沙盒')) + '</span>';
    if (compact) {
      const near = (a.dailyCap != null && (Number(a.todayVolume) || 0) >= a.dailyCap * 0.8) || (a.cap != null && (Number(a.monthVolume) || 0) >= a.cap * 0.8);
      return near ? '<span class="rt-tag orange i18n-skip" title="' + esc(pStateText(a)) + '">' + esc(pL('Near cap', '接近额度')) + '</span>' : '';
    }
    const bits = [];
    let hot = false;
    if (a.dailyCap != null) {
      const left = a.dailyCap - (Number(a.todayVolume) || 0);
      bits.push(pL(pMoney(left) + ' left today', '今日剩余 ' + pMoney(left)));
      if ((Number(a.todayVolume) || 0) >= a.dailyCap * 0.8) hot = true;
    }
    if (a.cap != null) {
      const left = a.cap - (Number(a.monthVolume) || 0);
      bits.push(pL(pMoney(left) + ' left this month', '本月剩余 ' + pMoney(left)));
      if ((Number(a.monthVolume) || 0) >= a.cap * 0.8) hot = true;
    }
    if (!bits.length) return '';
    return '<span class="rt-tag ' + (hot ? 'orange' : 'soft') + ' i18n-skip">' + esc(bits.join(' · ')) + '</span>';
  }
  function pStateText(a) {
    const bits = [];
    if (a.dailyCap != null) bits.push(pL(pMoney(a.dailyCap - (Number(a.todayVolume) || 0)) + ' left today', '今日剩余 ' + pMoney(a.dailyCap - (Number(a.todayVolume) || 0))));
    if (a.cap != null) bits.push(pL(pMoney(a.cap - (Number(a.monthVolume) || 0)) + ' left this month', '本月剩余 ' + pMoney(a.cap - (Number(a.monthVolume) || 0))));
    return bits.join(' · ');
  }
  function pWhySentence(a) {
    const why = pCapWhy(a);
    if (why === 'daily') return pL(a.name + ' reached its daily cap.', a.name + ' 的日额度已满。');
    if (why === 'monthly') return pL(a.name + ' reached its monthly cap.', a.name + ' 的月额度已满。');
    if (why === 'sandbox') return pL(a.name + ' is in sandbox, so live checkouts skip it.', a.name + ' 是沙盒账户，正式结账会跳过它。');
    return '';
  }

  // ---------------------------------------------------------------------------
  // Card routing
  //   Only cards need routing: one account renders card fields for a buyer.
  //   Default covers every buyer. A country override sends buyers in its
  //   countries to other accounts. A country sits in at most one override, so
  //   overrides never need ordering.
  //   Each route is { mode: 'priority' | 'percent', members: [{ accountId, weight }] }.
  //   Priority uses members in array order: the first account that can still
  //   take a new checkout wins. Percent splits new checkouts by weight; an
  //   unavailable account's share goes to the others. When nothing in an
  //   override can take the checkout, the buyer falls back to Default.
  // ---------------------------------------------------------------------------
  function pRouting() { return D.payments.routing; }
  function pRouteMembers(route) { return ((route && route.members) || []).filter((m) => pAcct(m.accountId)); }
  function pRouteMode(route) { return route && route.mode === 'percent' && pRouteMembers(route).length > 1 ? 'percent' : 'priority'; }
  function pPrimary() {
    const ms = pRouteMembers(pRouting().default);
    return ms.length ? pAcct(ms[0].accountId) : (pCardAccts()[0] || null);
  }
  function pNormalize(route) {
    if (pRouteMode(route) !== 'percent') return;
    const total = route.members.reduce((s, m) => s + (Number(m.weight) || 0), 0);
    if (!total || total === 100) return;
    let used = 0;
    route.members.forEach((m, i) => {
      if (i === route.members.length - 1) { m.weight = 100 - used; return; }
      m.weight = Math.round((Number(m.weight) || 0) / total * 100);
      used += m.weight;
    });
  }
  // Drops members whose account is gone. Returns overrides removed because nothing was left.
  function pPruneRoutes() {
    const R = pRouting();
    const ok = (m) => !!pAcct(m.accountId);
    R.default.members = (R.default.members || []).filter(ok);
    const removed = [];
    R.overrides = (R.overrides || []).filter((o) => {
      o.members = (o.members || []).filter(ok);
      if (!o.members.length) { removed.push(o); return false; }
      return true;
    });
    // With one card account left, an override can't differ from the default.
    if (pCardAccts().length <= 1 && R.overrides.length) { removed.push(...R.overrides); R.overrides = []; }
    if (!R.default.members.length) {
      const first = pCardAccts()[0];
      R.default = { mode: 'priority', members: first ? [{ accountId: first.id, weight: 100 }] : [] };
    }
    [R.default].concat(R.overrides).forEach((route) => {
      if (route.mode === 'percent' && route.members.length < 2) route.mode = 'priority';
      pNormalize(route);
    });
    return removed;
  }
  // An account that lists supported currencies can't take an order in any other currency.
  // An empty list means the merchant did not limit it.
  function pCcyWhy(a, ccy) {
    return ccy && a && Array.isArray(a.currencies) && a.currencies.length && a.currencies.indexOf(ccy) < 0 ? 'currency' : '';
  }
  function pPick(route, ccy) {
    const members = pRouteMembers(route);
    const rows = members.map((m) => { const a = pAcct(m.accountId); return { a, m, why: pCapWhy(a) || pCcyWhy(a, ccy) }; });
    const ok = rows.filter((r) => !r.why);
    const mode = pRouteMode(route);
    if (!ok.length) return { acct: null, skipped: rows, mode };
    if (mode === 'priority') {
      const at = rows.indexOf(ok[0]);
      return { acct: ok[0].a, skipped: rows.slice(0, at), mode };
    }
    const total = ok.reduce((s, r) => s + (Number(r.m.weight) || 0), 0) || 1;
    let best = ok[0];
    ok.forEach((r) => { if ((Number(r.m.weight) || 0) > (Number(best.m.weight) || 0)) best = r; });
    const share = (r) => Math.round((Number(r.m.weight) || 0) / total * 100);
    return {
      acct: best.a, mode, share: share(best),
      skipped: rows.filter((r) => r.why),
      others: ok.filter((r) => r !== best).map((r) => ({ a: r.a, share: share(r) })),
    };
  }
  function pOverrideFor(country) { return pRouting().overrides.find((o) => o.countries.indexOf(country) >= 0) || null; }
  function pResolveCard(country) {
    const ov = pOverrideFor(country);
    const ccy = pOrderCcy(country);
    let pick = pPick(ov || pRouting().default, ccy);
    let fell = null;
    if (!pick.acct && ov) { fell = pick; pick = pPick(pRouting().default, ccy); }
    return { override: ov, pick, fell, ccy };
  }
  // Why a route member was skipped for this order: cap, sandbox, or currency.
  function pSkipSentence(row, ccy) {
    if (row.why === 'currency') return pL(row.a.name + ' doesn\'t charge in ' + ccy + '.', row.a.name + ' 不收 ' + ccy + '。');
    return pWhySentence(row.a);
  }

  // ---------------------------------------------------------------------------
  // Countries, Klarna coverage, Tazapay local QR
  // ---------------------------------------------------------------------------
  const PAY_COUNTRIES = [
    ['United States', '美国'], ['Canada', '加拿大'], ['United Kingdom', '英国'], ['Ireland', '爱尔兰'], ['Germany', '德国'], ['France', '法国'],
    ['Netherlands', '荷兰'], ['Australia', '澳大利亚'], ['Mexico', '墨西哥'], ['Brazil', '巴西'], ['Argentina', '阿根廷'], ['Chile', '智利'],
    ['Colombia', '哥伦比亚'], ['Peru', '秘鲁'], ['Belgium', '比利时'], ['Luxembourg', '卢森堡'], ['Austria', '奥地利'], ['Switzerland', '瑞士'],
    ['Italy', '意大利'], ['Spain', '西班牙'], ['Portugal', '葡萄牙'], ['Sweden', '瑞典'], ['Norway', '挪威'], ['Denmark', '丹麦'],
    ['Finland', '芬兰'], ['Iceland', '冰岛'], ['Poland', '波兰'], ['Czech Republic', '捷克'], ['Slovakia', '斯洛伐克'], ['Hungary', '匈牙利'],
    ['Romania', '罗马尼亚'], ['Bulgaria', '保加利亚'], ['Greece', '希腊'], ['Croatia', '克罗地亚'], ['Slovenia', '斯洛文尼亚'], ['Estonia', '爱沙尼亚'],
    ['Latvia', '拉脱维亚'], ['Lithuania', '立陶宛'], ['Malta', '马耳他'], ['Cyprus', '塞浦路斯'], ['Turkey', '土耳其'], ['United Arab Emirates', '阿联酋'],
    ['Saudi Arabia', '沙特阿拉伯'], ['Qatar', '卡塔尔'], ['Kuwait', '科威特'], ['Israel', '以色列'], ['South Africa', '南非'], ['Egypt', '埃及'],
    ['Nigeria', '尼日利亚'], ['Kenya', '肯尼亚'], ['Hong Kong', '中国香港'], ['Taiwan', '中国台湾'], ['Japan', '日本'], ['South Korea', '韩国'],
    ['Singapore', '新加坡'], ['Malaysia', '马来西亚'], ['Thailand', '泰国'], ['Indonesia', '印度尼西亚'], ['Philippines', '菲律宾'], ['Vietnam', '越南'],
    ['India', '印度'], ['Pakistan', '巴基斯坦'], ['Bangladesh', '孟加拉国'], ['New Zealand', '新西兰'],
  ];
  const pCountry = (en) => { const row = PAY_COUNTRIES.find((c) => c[0] === en); return row ? pL(row[0], row[1]) : en; };
  function pCountriesText(list, max) {
    const lim = max || 4;
    const names = list.slice(0, lim).map(pCountry).join(pL(', ', '、'));
    return list.length > lim ? names + pL(' +' + (list.length - lim) + ' more', ' 等 ' + list.length + ' 国') : names;
  }
  // The merchant's own country limit on an independent method: { mode: all | only | except, countries }.
  // null when the method shows in every country it can serve.
  function pRule(holder) {
    const r = holder && holder.countryRule;
    return r && (r.mode === 'only' || r.mode === 'except') && (r.countries || []).length ? r : null;
  }
  function pRuleAllows(holder, country) {
    const r = pRule(holder);
    if (!r) return true;
    const listed = r.countries.indexOf(country) >= 0;
    return r.mode === 'only' ? listed : !listed;
  }
  function pRuleText(holder, max) {
    const r = pRule(holder);
    if (!r) return '';
    const list = pCountriesText(r.countries, max || 4);
    return r.mode === 'only' ? pL('Only in ' + list, '只在 ' + list + ' 展示') : pL('Hidden in ' + list, '在 ' + list + ' 隐藏');
  }
  // Countries field for an independent method's Manage form. Note: a per-method sentence under the field.
  function pRuleField(note) {
    const opt = (v, en, zh) => '<label><input type="radio" name="cr-mode" data-cr-mode value="' + v + '"> ' + esc(pL(en, zh)) + '</label>';
    return '<div class="rt-field cr-field i18n-skip"><div class="fl">' + esc(pL('Countries', '国家')) + '</div>' +
      '<div class="rt-modes">' + opt('all', 'All countries', '所有国家') + opt('only', 'Only these countries', '只在这些国家') + opt('except', 'All countries except these', '除这些国家外') + '</div>' +
      '<div data-cr-pick style="margin-top:8px"><div class="rt-cbox" data-cr-box><div class="rt-chips" data-cr-chips></div>' +
      '<input class="input" data-cr-q placeholder="' + esc(pL('Search countries', '搜索国家')) + '"><div class="rt-clist" data-cr-list></div></div></div>' +
      '<div class="muted" style="font-size:12px;line-height:1.55;margin-top:6px">' + esc(note) + '</div>' +
      '<div class="rt-err" data-cr-err></div></div>';
  }
  // Wires the Countries field to draft.rule. Returns a check() for Save: false and shows the error when a list is empty.
  function pBindRule(m, draft) {
    const st = draft.rule;
    const paint = () => {
      m.querySelectorAll('[data-cr-mode]').forEach((el) => { el.checked = el.value === st.mode; });
      m.querySelector('[data-cr-pick]').style.display = st.mode === 'all' ? 'none' : '';
      m.querySelector('[data-cr-chips]').innerHTML = st.countries.length
        ? st.countries.map((c) => '<span class="rt-chip">' + esc(pCountry(c)) + '<button type="button" data-cr-x="' + esc(c) + '" aria-label="Remove">×</button></span>').join('')
        : '<span class="muted" style="font-size:12.5px">' + esc(pL('Select countries', '选择国家')) + '</span>';
      const q = st.q.trim().toLowerCase();
      const rows = PAY_COUNTRIES.filter((c) => !q || c[0].toLowerCase().indexOf(q) >= 0 || c[1].indexOf(q) >= 0);
      m.querySelector('[data-cr-list]').innerHTML = rows.length
        ? rows.map((c) => '<label><input type="checkbox" data-cr-c="' + esc(c[0]) + '"' + (st.countries.indexOf(c[0]) >= 0 ? ' checked' : '') + '> <span>' + esc(pL(c[0], c[1])) + '</span></label>').join('')
        : '<div class="muted" style="padding:8px 10px;font-size:12.5px">' + esc(pL('No matching country', '没有匹配的国家')) + '</div>';
    };
    const clear = () => { m.querySelector('[data-cr-err]').textContent = ''; m.querySelector('[data-cr-box]').classList.remove('is-err'); };
    const field = m.querySelector('.cr-field');
    // Enter in the search box should not save the dialog.
    field.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-cr-q]')) { e.preventDefault(); e.stopPropagation(); } }, true);
    field.addEventListener('input', (e) => {
      if (!e.target.matches('[data-cr-q]')) return;
      st.q = e.target.value;
      const keep = e.target.selectionStart;
      paint();
      const q = m.querySelector('[data-cr-q]'); q.value = st.q; q.focus(); q.setSelectionRange(keep, keep);
    });
    field.addEventListener('change', (e) => {
      const t = e.target;
      if (t.matches('[data-cr-mode]')) { st.mode = t.value; clear(); paint(); }
      if (t.matches('[data-cr-c]')) {
        const c = t.dataset.crC;
        st.countries = t.checked ? st.countries.concat(st.countries.indexOf(c) < 0 ? [c] : []) : st.countries.filter((x) => x !== c);
        clear(); paint();
      }
    });
    field.addEventListener('click', (e) => {
      const x = e.target.closest('[data-cr-x]');
      if (x) { st.countries = st.countries.filter((c) => c !== x.dataset.crX); paint(); }
    });
    paint();
    return () => {
      if (st.mode === 'all' || st.countries.length) return true;
      m.querySelector('[data-cr-err]').textContent = pL('Select at least one country.', '至少选择一个国家。');
      m.querySelector('[data-cr-box]').classList.add('is-err');
      return false;
    };
  }
  // Order currency for the preview: the buyer's local currency when the store has it on
  // (Settings → Currencies), otherwise the store currency. Bulgaria uses EUR from 2026-01-01.
  const PAY_LOCAL_CCY = {
    'United States': 'USD', 'Canada': 'CAD', 'United Kingdom': 'GBP', 'Australia': 'AUD', 'Mexico': 'MXN', 'Brazil': 'BRL',
    'Argentina': 'ARS', 'Chile': 'CLP', 'Colombia': 'COP', 'Peru': 'PEN', 'Switzerland': 'CHF', 'Sweden': 'SEK', 'Norway': 'NOK',
    'Denmark': 'DKK', 'Iceland': 'ISK', 'Poland': 'PLN', 'Czech Republic': 'CZK', 'Hungary': 'HUF', 'Romania': 'RON', 'Turkey': 'TRY',
    'United Arab Emirates': 'AED', 'Saudi Arabia': 'SAR', 'Qatar': 'QAR', 'Kuwait': 'KWD', 'Israel': 'ILS', 'South Africa': 'ZAR',
    'Egypt': 'EGP', 'Nigeria': 'NGN', 'Kenya': 'KES', 'Hong Kong': 'HKD', 'Taiwan': 'TWD', 'Japan': 'JPY', 'South Korea': 'KRW',
    'Singapore': 'SGD', 'Malaysia': 'MYR', 'Thailand': 'THB', 'Indonesia': 'IDR', 'Philippines': 'PHP', 'Vietnam': 'VND', 'India': 'INR',
    'Pakistan': 'PKR', 'Bangladesh': 'BDT', 'New Zealand': 'NZD',
  };
  ['Ireland', 'Germany', 'France', 'Netherlands', 'Belgium', 'Luxembourg', 'Austria', 'Italy', 'Spain', 'Portugal', 'Finland', 'Slovakia',
    'Greece', 'Croatia', 'Slovenia', 'Estonia', 'Latvia', 'Lithuania', 'Malta', 'Cyprus', 'Bulgaria'].forEach((c) => { PAY_LOCAL_CCY[c] = 'EUR'; });
  function pOrderCcy(country) {
    const base = (D.currency && D.currency.defaultCode) || 'USD';
    const local = PAY_LOCAL_CCY[country];
    if (!local || local === base) return base;
    const row = ((D.currency && D.currency.list) || []).find((r) => r.code === local);
    return row && row.currency_status === 1 ? local : base;
  }
  const KLARNA_COUNTRIES = ['Australia', 'Austria', 'Belgium', 'Canada', 'Czech Republic', 'Denmark', 'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'Ireland', 'Italy', 'Mexico', 'Netherlands', 'New Zealand', 'Norway', 'Poland', 'Portugal', 'Romania', 'Slovakia', 'Spain', 'Sweden', 'Switzerland', 'United Kingdom', 'United States'];
  const PAY_QR = {
    paynow: { label: 'PayNow (SGD)', country: 'Singapore', badge: 'paynow-badge.png' },
    promptpay: { label: 'PromptPay (THB)', country: 'Thailand', badge: 'promptpay-badge.png' },
    qris: { label: 'QRIS (IDR)', country: 'Indonesia', badge: 'qris-badge.png' },
    qrph: { label: 'QR Ph (PHP)', country: 'Philippines', badge: 'qrph-badge.png' },
    pix: { label: 'PIX (BRL)', country: 'Brazil', badge: 'pix-badge.png' },
    upi: { label: 'UPI (INR)', country: 'India', badge: 'upi-badge.png' },
  };
  function pTazapayQrLabels(account) {
    return ((account && account.qrMethods) || []).map((k) => PAY_QR[k] && PAY_QR[k].label).filter(Boolean);
  }
  function pQrAccounts() { return (D.payments.accounts || []).filter((a) => a.key === 'tazapay'); }
  function pQrAccount() {
    const list = pQrAccounts();
    return list.find((a) => a.id === D.payments.localQr.accountId) || list[0] || null;
  }
  function pQrFor(country) {
    const a = pQrAccount();
    if (!a) return null;
    const k = (a.qrMethods || []).find((x) => PAY_QR[x] && PAY_QR[x].country === country);
    return k ? { acct: a, key: k, label: PAY_QR[k].label, badge: PAY_QR[k].badge, why: pCapWhy(a) } : null;
  }

  // ---------------------------------------------------------------------------
  // ① Cards & Express checkout
  // ---------------------------------------------------------------------------
  function pIntro(a) {
    const antom = a.key === 'antom';
    const express = pExpressFor(a);
    const fixedAddress = pUnderCard(a).length > 0;
    const cardOnly = !express.length && !antom && !fixedAddress;
    return antom
      ? 'Card fields use this Antom account. Wallets from the same account appear by buyer country.'
      : (a.key === 'oceanpay'
        ? 'Card input shows at checkout. Google Pay appears under Cards and supports subscriptions and additional charges. Apple Pay is not integrated.'
        : (a.key === 'tazapay'
          ? pL('Tazapay is hidden on subscription checkouts and does not support post-purchase one-click charges.', 'Tazapay 不在订阅结账中出现，也不支持购后一键追加扣款。')
          : (a.key === 'square' || a.key === 'poynt'
            ? 'Card input and Express Checkout both show at checkout. Apple Pay and Google Pay are hidden on subscription checkouts and don\'t support post-purchase one-click charges.'
            : (a.key === 'nmi'
              ? 'Card input shows at checkout. Apple Pay and Google Pay appear under Cards. Those wallets do not support subscriptions or additional charges.'
              : a.key === 'whop'
                ? 'Card input shows at checkout. Whop renders Apple Pay and Google Pay with its card form when the buyer\'s device supports them. Subscriptions and post-purchase charges use the saved payment method.'
                : (fixedAddress
                ? 'Card input shows at checkout. Apple Pay and Google Pay appear under Cards.'
                : (cardOnly
                  ? 'Once a processor is connected, card input shows at checkout. This processor does not provide Apple Pay or Google Pay.'
                  : 'Once a processor is connected, card input and Express both show at checkout automatically; the specific wallets are auto-detected by buyer device/environment.'))))));
  }
  // The detail rows main always showed for the processor: Cards, Under Cards, Express, Antom wallets.
  function pDetailRows(a) {
    const paypalCards = a.key === 'paypal_cards';
    const antom = a.key === 'antom';
    const express = pExpressFor(a);
    const under = pUnderCard(a);
    const expIcos = express.map((id) => PAY_ICON[id]).join(' ');
    const fixedAddress = under.length > 0;
    const cardOnly = !express.length && !antom && !fixedAddress;
    const cardMeta = (paypalCards ? 'PayPal Card Fields · Visa / Mastercard / Amex …' : 'Visa / Mastercard / Amex / UnionPay …') + ' · ' + pDashLink(a.key, 'Manage in dashboard ↗');
    const underMeta = a.key === 'nmi'
      ? 'Apple Pay and Google Pay appear under Cards. They do not support subscriptions or additional charges.'
      : (a.key === 'oceanpay'
        ? 'Google Pay appears under Cards and supports subscriptions and additional charges. Apple Pay is not integrated.'
        : (a.key === 'whop'
          ? 'Rendered by Whop when the buyer\'s device supports them. Subscriptions and post-purchase charges use the saved payment method.'
          : 'Apple Pay and Google Pay appear under Cards. They use a fixed shipping address, so buyers cannot change the shipping method.'));
    // PayPal's Google Pay takes one-time payments only (see the capabilities table), unlike its Apple Pay.
    const expressMeta = paypalCards && express.indexOf('googlepay') >= 0
      ? esc(pL('Auto-rendered by buyer environment. Google Pay is hidden automatically when the checkout includes a subscription product, and doesn\'t support post-purchase one-click charges.',
        '按买家设备自动展示。结账含订阅商品时自动隐藏 Google Pay，它也不支持购后一键追加扣款。'))
      : a.key === 'tazapay'
      ? 'Apple Pay and Google Pay are not available.'
      : (a.key === 'square' || a.key === 'poynt'
        ? 'Apple Pay and Google Pay appear in Express Checkout. They are hidden on subscription checkouts and don\'t support post-purchase one-click charges.'
        : (a.key === 'oceanpay'
          ? 'Google Pay is not shown in Express Checkout. It appears under Cards and supports subscriptions and additional charges. Apple Pay is not integrated.'
          : (a.key === 'nmi'
            ? 'Apple Pay and Google Pay are not shown in Express Checkout. They appear under Cards and do not support subscriptions or additional charges.'
            : (fixedAddress
              ? 'Apple Pay and Google Pay are not shown in Express Checkout. They appear under Cards.'
              : (antom
                ? 'Apple Pay and Google Pay are not part of this connection.'
                : (cardOnly
                  ? 'This processor supports card payments only. Apple Pay and Google Pay are not available.'
                  : 'Auto-rendered by buyer environment'))))));
    const underRow = fixedAddress
      ? '<div class="slot-row"><span class="ic">' + under.map((id) => PAY_ICON[id]).join(' ') + '</span><div class="bd"><span class="lbl">Under Cards</span><span class="meta">' + underMeta + '</span></div></div>'
      : '';
    const expressEmpty = fixedAddress ? 'Not in Express Checkout' : 'This processor has no Express';
    const expressRow = '<div class="slot-row"><span class="ic">' + (expIcos || '<span class="muted" style="font-size:12px">' + expressEmpty + '</span>') + '</span><div class="bd"><span class="lbl">Express Checkout</span><span class="meta">' + expressMeta + '</span></div></div>';
    const antomWallets = antom
      ? '<div class="slot-row"><span class="ic"><span class="pm-mono">Alipay</span></span><div class="bd"><span class="lbl">Wallets from this account</span><span class="meta">Alipay, AlipayHK, Kakao Pay, GCash, Touch \'n Go, and DANA appear by buyer country. They use this Antom account and are not connected separately.</span></div></div>'
      : '';
    return '<div class="slot-row"><span class="ic">' + PAY_ICON.cards + '</span><div class="bd"><span class="lbl">Cards</span><span class="meta">' + cardMeta + '</span></div></div>' +
      underRow + expressRow + antomWallets;
  }
  function pMethodsLine(a) {
    const ids = pExpressFor(a).concat(pUnderCard(a));
    return '<span class="rt-ico">' + PAY_ICON.cards + ids.map((id) => PAY_ICON[id]).join('') + '</span>';
  }
  function pRouteSummary(route) {
    const ms = pRouteMembers(route);
    if (pRouteMode(route) === 'percent') {
      return '<span class="rt-flow"><span class="rt-tag gray i18n-skip">' + esc(pL('Split', '按比例')) + '</span>' + ms.map((m) => {
        const a = pAcct(m.accountId);
        return '<span class="rt-acct">' + pAcctChip(a, 14) + '<b class="i18n-skip">' + esc(String(m.weight)) + '%</b>' + pStateTag(a, true) + '</span>';
      }).join('<span class="rt-sep i18n-skip">·</span>') + '</span>';
    }
    return '<span class="rt-flow">' + ms.map((m) => {
      const a = pAcct(m.accountId);
      return '<span class="rt-acct">' + pAcctChip(a, 14) + pStateTag(a, true) + '</span>';
    }).join('<span class="rt-sep i18n-skip">→</span>') + '</span>';
  }
  function pSlot() {
    const accts = pCardAccts();
    const a = pPrimary();
    const R = pRouting();
    const defMode = pRouteMode(R.default);
    const routed = accts.length > 1 || R.overrides.length > 0;
    const left = D.payments.processors.filter((p) => !pInstCount(p.key));
    const picker = '<div class="proc-pick"><span class="lab">' + (routed ? T('Card accounts', '银行卡账户') : 'Card processor') + '</span>' +
      accts.map((p) => {
        const on = defMode === 'priority' && a && p.id === a.id;
        const cfg = p.accountKey ? 'data-cfg="' + p.accountKey + '"' : 'data-cfg-acct="' + esc(p.id) + '"';
        const cog = '<button class="pchip-cog" ' + cfg + ' title="Manage credentials">⚙</button>';
        const why = pCapWhy(p);
        // Say why the account is skipped right in the chip; a bare dot needed a hover to explain itself.
        const dot = why ? '<span class="rt-tag ' + (why === 'sandbox' ? 'gray' : 'red') + ' cap-tag i18n-skip" title="' + esc(pWhySentence(p)) + '">' +
          esc(why === 'daily' ? pL('Daily cap reached', '日额度已满') : why === 'monthly' ? pL('Monthly cap reached', '月额度已满') : pL('Sandbox', '沙盒')) + '</span>' : '';
        if (on) return '<span class="pchip on"><span class="pchip-name">' + pAcctChip(p) + dot + '</span>' + cog + '</span>';
        return '<span class="pchip"><button class="pchip-name" data-setproc="' + esc(p.id) + '" title="' + esc(pL('Set as default', '设为默认')) + '">' + pAcctChip(p) + dot + '</button>' + cog + '</span>';
      }).join('') +
      (accts.length ? '<button class="add" data-another-acct>+ ' + T('Another account', '再连一个账户') + '</button>' : '') +
      left.map((p) => '<button class="add" data-cfg="' + p.key + '">+ ' + esc(p.name) + '</button>').join('') + '</div>';
    if (!a) {
      return '<div class="panel card-pad"><div class="slot-head"><span class="slot-title">Cards &amp; Express processor</span>' + picker + '</div>' +
        '<div class="muted" style="padding:14px 0 4px;font-size:13px">No processor connected yet. Click “+ …” above to connect one and start accepting cards and Apple/Google Pay.</div></div>';
    }
    let body;
    if (defMode === 'percent') {
      const ms = pRouteMembers(R.default);
      body = '<div class="slot-title" style="margin:2px 0 6px">' + T('Default · split by percentage', '默认 · 按比例分配') + '</div>' +
        '<div class="sec-sub" style="margin:0 0 6px">' + T('New checkouts are split between these accounts. Express wallets follow the account that takes the checkout.', '新结账按比例分给这些账户。快捷支付跟随接这笔结账的账户。') + '</div>' +
        ms.map((m) => {
          const x = pAcct(m.accountId);
          return '<div class="slot-row"><span class="ic rt-share i18n-skip">' + esc(String(m.weight)) + '%</span><div class="bd"><span class="lbl rt-acct">' + pAcctChip(x, 16) + pStateTag(x) + '</span><span class="meta">' + pMethodsLine(x) + ' · ' + pDashLink(x.key, 'Manage in dashboard ↗') + '</span></div></div>';
        }).join('') +
        '<div class="rt-row"><div class="bd"><div class="rt-k">' + T('If an account can\'t take a new checkout', '某个账户接不了新结账时') + '</div><div class="rt-v">' + T('Its share goes to the other accounts in this split.', '它的比例分给其余账户。') + '</div></div><button class="set-prim" data-rt-edit="default">' + T('Edit', '编辑') + '</button></div>';
    } else {
      const backups = pRouteMembers(R.default).slice(1).map((m) => pAcct(m.accountId));
      const title = routed
        ? '<span class="rt-acct">' + T('Default · ', '默认 · ') + '<span class="i18n-skip">' + esc(a.name) + '</span>' + pStateTag(a) + '</span>'
        : 'Processed by ' + esc(a.name);
      body = '<div class="slot-title" style="margin:2px 0 6px">' + title + '</div>' +
        '<div class="sec-sub" style="margin:0 0 14px">' + pIntro(a) + '</div>' +
        pDetailRows(a);
      if (accts.length > 1) {
        body += '<div class="rt-row"><div class="bd"><div class="rt-k">' + T('When ' + a.name + ' can\'t take a new checkout', '当 ' + a.name + ' 接不了新结账时') + '</div><div class="rt-v">' +
          (backups.length
            ? pRouteSummary({ mode: 'priority', members: pRouteMembers(R.default).slice(1) })
            : '<span class="rt-warn">' + T('No backup. New buyers won\'t see card payment.', '没有备用账户，新进入的买家看不到银行卡支付。') + '</span>') +
          '</div></div><button class="set-prim" data-rt-edit="default">' + (backups.length ? T('Edit', '编辑') : T('Add backup', '添加备用账户')) + '</button></div>';
      }
    }
    let overrides = '';
    if (accts.length > 1 || R.overrides.length) {
      overrides = '<div class="rt-block"><div class="rt-head"><div class="bd"><div class="rt-k">' + T('Country overrides', '国家例外') + '</div>' +
        '<div class="rt-v">' + T('Buyers in these countries use other card accounts. Every other buyer uses the default.', '这些国家的买家改走其他银行卡账户，其余买家走默认。') + '</div></div>' +
        '<button class="set-prim" data-rt-add>+ ' + T('Add country override', '添加国家例外') + '</button></div>' +
        (R.overrides.length
          // Countries on the first line, the route under them, like the fallback row above.
          // The countries have their own line here, so every one is listed; one-line summaries elsewhere still shorten.
          ? R.overrides.map((o) => '<div class="rt-ov"><div class="bd"><div class="c i18n-skip">' + esc(pCountriesText(o.countries, Infinity)) + '</div>' +
            '<div class="v">' + pRouteSummary(o) + '</div></div>' +
            '<button class="set-prim" data-rt-edit="' + esc(o.id) + '">' + T('Edit', '编辑') + '</button></div>').join('')
          : '<div class="muted rt-empty">' + T('No country override yet. Every buyer uses the default.', '还没有国家例外，所有买家都走默认。') + '</div>') +
        '</div>';
    } else {
      overrides = '<div class="rt-row"><div class="bd"><div class="rt-v">' + T('Connect another card account to add a backup, split new checkouts, or use a different account in some countries.', '再连接一个银行卡账户后，可以设置备用账户、按比例分配，或让部分国家走其他账户。') + '</div></div></div>';
    }
    const used = {};
    [R.default].concat(R.overrides).forEach((route) => pRouteMembers(route).forEach((m) => { used[m.accountId] = true; }));
    const idle = accts.filter((x) => !used[x.id]);
    const idleNote = idle.length && accts.length > 1
      ? '<div class="rt-idle i18n-skip">' + esc(pL(
        idle.map((x) => x.name).join(', ') + (idle.length > 1 ? ' aren\'t' : ' isn\'t') + ' used for cards yet. Add ' + (idle.length > 1 ? 'them' : 'it') + ' as a backup, to a split, or to a country override.',
        idle.map((x) => x.name).join('、') + ' 还没用来收银行卡。可以把它设为备用、加入按比例分配，或用于国家例外。')) + '</div>'
      : '';
    return '<div class="panel card-pad slot-panel">' +
      '<div class="slot-head"><span class="slot-title">' + (routed ? T('Cards & Express routing', '银行卡与快捷支付分配') : 'Cards &amp; Express processor') + '</span>' + picker + '</div>' +
      idleNote + body + overrides +
    '</div>';
  }

  // ② 独立支付方式（PayPal / Klarna 自有直连 / Tazapay 本地扫码）
  function pIndep() {
    let html = ''; const pp = D.payments.paypal;
    // One line under a connected method that the merchant limited by buyer country.
    const ruleLine = (key) => {
      const hd = PAY_WALLET[key].holder();
      return pWalletOn(key) && pRule(hd)
        ? '<div class="imeth-cr i18n-skip"><span class="k">' + esc(pL('Countries', '国家')) + '</span>' + esc(pRuleText(hd, 6)) + '</div>'
        : '';
    };
    const venmoOn = pp.connected && (pp.capabilities || {}).venmo === 'enabled';
    const ppExtras = (D.payments.accounts || []).filter(pIsExtraPaypal);
    const exNames = ppExtras.map((x) => x.name);
    // One line per extra PayPal account that is limited by buyer country, like the main account's Countries line.
    const exRules = ppExtras.filter((x) => pRule(x)).map((x) =>
      '<div class="imeth-cr i18n-skip"><span class="k">' + esc(x.name) + '</span>' + esc(pRuleText(x, 6)) + '</div>').join('');
    const ppExtraNote = ppExtras.length ? exRules + '<div class="dnote i18n-skip">' + esc(pp.connected
      ? pL('Buyers whose cards go to ' + exNames.join(' or ') + ' get the PayPal button and Venmo from that account, with its caps and country setting. Everyone else gets them from this account.',
        '银行卡走 ' + exNames.join(' 或 ') + ' 的买家，PayPal 按钮和 Venmo 也来自那个账户，按它的额度和国家设置。其他买家看到的来自这个账户。')
      : pL('Buyers whose cards go to ' + exNames.join(' or ') + ' get the PayPal button and Venmo from that account. Connect a PayPal account here to show them to everyone else.',
        '银行卡走 ' + exNames.join(' 或 ') + ' 的买家，PayPal 按钮和 Venmo 来自那个账户。在这里连接 PayPal 账户后，其他买家也能看到。')) +
      (exRules ? esc(pL(' Where that account\'s country setting hides its button, those buyers see no PayPal button at all.', '在那个账户的国家设置隐藏按钮的地方，这些买家完全看不到 PayPal 按钮。')) : '') + '</div>' : '';
    const venmoNote = pp.connected
      ? (venmoOn
        ? '<div class="dnote">Venmo is included with this PayPal account and appears for buyers in the United States. It is not a separate connection.</div>'
        : '<div class="dnote">Venmo is not enabled on this PayPal account, so it does not appear for buyers.</div>')
      : '<div class="dnote">Venmo appears for buyers in the United States after this PayPal account is connected and Venmo is enabled. It is not a separate connection.</div>';
    html += '<div class="panel imeth paypal-method"><div class="imeth-head"><span class="lg">' + payImg('paypal-logo.svg', 24) + '</span><div><div class="nm">PayPal Wallet</div><div class="sub">Independent wallet, self-settling · runs alongside the card processor</div></div><div class="right">' + (pp.connected ? pStateTag(pp) : '') + pMethPill(pp.connected) + (pp.connected ? '<button class="set-prim" data-cfg="paypal">Manage</button>' : '<button class="btn btn-primary" data-cfg="paypal">Connect</button>') + '</div></div>' + ruleLine('paypal') + ppExtraNote + venmoNote + '</div>';
    // Shop Pay, Klarna, Amazon Pay and Sezzle each connect the merchant's own account (order follows live admin).
    const row = (key, logo, name, sub, note) => {
      const on = pWalletOn(key);
      return '<div class="panel imeth" style="display:block"><div style="display:flex;align-items:center;gap:13px"><span class="lg">' + logo + '</span><div><div class="nm">' + name + '</div><div class="sub">' + sub + '</div></div>' +
        '<div class="right">' + (on ? pStateTag(pWalletAcct(key)) : '') + pMethPill(on) + (on ? '<button class="set-prim" data-cfg="' + key + '">Manage</button>' : '<button class="btn btn-primary" data-cfg="' + key + '">Connect</button>') + '</div></div>' +
        ruleLine(key) + (note || '') + '</div>';
    };
    html += row('shoppay', SHOP_PAY_MARK, 'Shop Pay', 'Independent wallet · runs alongside the card processor · hidden for subscriptions');
    html += row('klarna_direct', payImg('klarna.svg', 24), 'Klarna · own direct account', 'Your own Klarna direct account · rates usually better than via a PSP',
      '<div class="dnote">💡 Klarna at checkout uses your direct account; if the active processor also has Klarna enabled, it defers to the direct account automatically to avoid showing twice to buyers.</div>');
    {
      const az = D.payments.amazonPay;
      const region = AMAZON_REGION[az.region] || AMAZON_REGION.na;
      const ledger = AMAZON_LEDGER[az.region] || 'USD';
      const multi = az.region === 'eu' || az.region === 'uk';
      const note = pWalletOn('amazonpay')
        ? '<div class="dnote i18n-skip">💡 ' + esc(multi
          ? pL('Region: ' + region[0] + '. Buy Now charges in ' + ledger + '. Amazon Pay under the card option also takes ' + (AMAZON_MULTI.length - 1) + ' other currencies, paid by Visa or Mastercard only.',
            '区域：' + region[1] + '。Buy Now 只收 ' + ledger + '；卡选项下方的 Amazon Pay 还能收另外 ' + (AMAZON_MULTI.length - 1) + ' 种币种，只能用 Visa 或 Mastercard 付。')
          : pL('Region: ' + region[0] + '. Amazon Pay shows only on ' + ledger + ' orders.', '区域：' + region[1] + '。Amazon Pay 只在 ' + ledger + ' 订单出现。')) +
          pL(' ', '') + esc(pL('If the card account also offers Amazon Pay (Stripe), it steps aside on orders this account can charge, so buyers don\'t see it twice.',
            '如果银行卡账户也带 Amazon Pay（Stripe），在这个账户能收的订单里会自动让位，买家不会看到两次。')) + '</div>'
        : '';
      html += row('amazonpay', payImg('amazonpay.svg?v=20260723amazonpayicon1', 26), 'Amazon Pay · own merchant account', 'Independent wallet · Buy Now in Express checkout and Amazon Pay under the card option', note);
    }
    html += row('sezzle', payImg('sezzle.svg?v=20261218fit', 20), 'Sezzle · own merchant account', 'Buy now, pay later · Sezzle button in Express checkout (USD / CAD orders)');
    {
      const list = pQrAccounts();
      const q = pQrAccount();
      const name = T('Tazapay · local QR payments', 'Tazapay · 本地扫码支付');
      if (q) {
        const methods = (q.qrMethods || []).filter((k) => PAY_QR[k]);
        const pick = list.length > 1
          ? '<label class="rt-inline">' + T('Account', '账户') + ' <select data-qr-acct class="i18n-skip">' + list.map((x) => '<option value="' + esc(x.id) + '"' + (x.id === q.id ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('') + '</select></label>'
          : '';
        html += '<div class="panel imeth" style="display:block"><div style="display:flex;align-items:center;gap:13px"><span class="lg">' + payImg('tazapay-mark.png', 24) + '</span><div><div class="nm">' + name + '</div><div class="sub">' + T('Runs alongside whichever account takes cards. Each method shows only to buyers in its own country.', '与银行卡账户同时出现，不跟随银行卡走哪一家。每种扫码方式只对对应国家的买家展示。') + '</div></div><div class="right">' + pStateTag(q) + pMethPill(true) + '<button class="set-prim" data-cfg-acct="' + esc(q.id) + '">Manage</button></div></div>' +
          '<div class="rt-qr">' + (methods.length
            ? methods.map((k) => '<span class="rt-qr-item">' + payImg(PAY_QR[k].badge, 16) + '<span class="i18n-skip">' + esc(PAY_QR[k].label) + ' · ' + esc(pCountry(PAY_QR[k].country)) + '</span></span>').join('')
            : '<span class="muted">' + T('No local QR method is selected. Choose them in Manage.', '还没有选择扫码方式，请在管理里勾选。') + '</span>') + pick + '</div>' +
          '<div class="dnote">' + T('Uses the caps of ' + q.name + '. When its cap is reached, these methods are hidden and cards are not affected.', '与 ' + q.name + ' 共用额度。额度用满后这些扫码方式隐藏，不影响银行卡。') + '</div></div>';
      } else {
        html += '<div class="panel imeth"><span class="lg">' + payImg('tazapay-mark.png', 24) + '</span><div><div class="nm">' + name + '</div><div class="sub">' + T('PayNow, PromptPay, QRIS, QR Ph, PIX, and UPI for buyers in those countries. Connect a Tazapay account to offer them.', 'PayNow、PromptPay、QRIS、QR Ph、PIX、UPI，只对对应国家的买家展示。连接 Tazapay 账户后即可提供。') + '</div></div><div class="right"><span class="pill pill-gray"><span class="dot"></span>Not connected</span><button class="btn btn-primary" data-cfg="tazapay">Connect</button></div></div>';
      }
    }
    return html;
  }

  // ---------------------------------------------------------------------------
  // Preview by buyer country (对齐实测：快捷支付按钮 → OR → 银行卡)
  // ---------------------------------------------------------------------------
  function pPreviewState(country) {
    const P = D.payments;
    const r = pResolveCard(country);
    const ccy = r.ccy;
    const a = r.pick.acct;
    const pp = P.paypal;
    const k = P.klarna;
    const q = pQrFor(country);
    const klarnaHere = KLARNA_COUNTRIES.indexOf(country) >= 0;
    const klarnaCcyBlocked = Array.isArray(k.currencies) && k.currencies.length > 0 && k.currencies.indexOf(ccy) < 0;
    // Independent methods the merchant limited by buyer country, hidden for this buyer.
    const ruledOut = {};
    Object.keys(PAY_WALLET).forEach((key) => { if (pWalletOn(key) && !pRuleAllows(PAY_WALLET[key].holder(), country)) ruledOut[key] = true; });
    const klarnaDirect = k.directConnected && !pCapWhy(k) && klarnaHere && !klarnaCcyBlocked && !ruledOut.klarna_direct;
    // Own Amazon Pay account: Buy Now only in the ledger currency. EU and UK accounts also take
    // the multi-currency list, but only as the Amazon Pay option under Cards.
    const az = P.amazonPay;
    const azReady = pWalletOn('amazonpay') && !pCapWhy(az) && !ruledOut.amazonpay;
    const ledger = AMAZON_LEDGER[az.region] || 'USD';
    const azMulti = (az.region === 'eu' || az.region === 'uk') && AMAZON_MULTI.indexOf(ccy) >= 0;
    const amazonBuyNow = azReady && ccy === ledger;
    const amazonOption = azReady && (ccy === ledger || azMulti);
    const sezzleOn = pWalletOn('sezzle') && !pCapWhy(P.sezzle) && SEZZLE_CCY.indexOf(ccy) >= 0 && !ruledOut.sezzle;
    const shopPayOn = pWalletOn('shoppay') && !pCapWhy(P.shopPay) && !ruledOut.shoppay;
    // Klarna through the card account only shows inside Klarna coverage and defers to a direct Klarna account.
    // Amazon Pay through the card account steps aside wherever the own Amazon Pay account shows.
    const fromAcct = a ? pExpressFor(a) : [];
    // A country limit on the own Amazon Pay account also hides the card account's Amazon Pay there.
    // When an extra PayPal account takes this buyer's cards, the page loads that PayPal account, so its button replaces the main one.
    const ppAlt = pIsExtraPaypal(a) ? a : null;
    const ppBtn = ppAlt ? pRuleAllows(ppAlt, country) : (pp.connected && !pCapWhy(pp) && !ruledOut.paypal);
    const express = fromAcct.filter((id) => (id !== 'klarna' || (klarnaHere && !k.directConnected)) && (id !== 'amazonpay' || (!amazonOption && !ruledOut.amazonpay)));
    return {
      r, a, ccy, express, ledger, ruledOut,
      amazonRuled: !!ruledOut.amazonpay && fromAcct.indexOf('amazonpay') >= 0,
      amazonDeferred: amazonOption && fromAcct.indexOf('amazonpay') >= 0,
      underCard: a ? pUnderCard(a) : [],
      hasPaypal: ppBtn,
      venmoOn: ppBtn && (pp.capabilities || {}).venmo === 'enabled' && country === 'United States',
      ppFrom: ppAlt, ppAltRuled: !!ppAlt && !pRuleAllows(ppAlt, country),
      klarnaDirect, klarnaHere, klarnaCcyBlocked,
      qr: q && !q.why ? q : null,
      qrSkipped: q && q.why ? q : null,
      shopPayOn, sezzleOn, amazonBuyNow, amazonOption,
    };
  }
  // Draws what the live checkout renders (bestcheckout-frontend 2026-12-08 + theme-renderer):
  //   Express checkout: flex row, three buttons a line, 46px; Shop Pay and Stripe's wallet group take a full line.
  //     Order: Shop Pay, PayPal (Venmo), Amazon Pay Buy Now, Sezzle, then the card account's wallets.
  //   OR divider.
  //   Payment: one connected list. Order: Card, Tazapay QR, wallets under the card, PayPal, Klarna, Amazon Pay.
  //     Only Card (brand logos, hidden for Airwallex and Checkout.com), PayPal and Klarna carry a logo;
  //     the rest are title only. Sezzle is Express only.
  //   Selected Card opens card fields and the billing checkbox. PayPal and Amazon Pay replace Pay now with their own button.
  // Buyer-facing text stays English, as on the live checkout.
  let pPvSel = '';
  function pPreviewMethods(s) {
    const a = s.a;
    const m = [];
    if (a) m.push({ id: 'card', title: 'Credit card' });
    if (s.qr) m.push({ id: 'qr', title: s.qr.label.replace(/\s*\(.*\)$/, '') });
    s.underCard.forEach((id) => m.push({ id: 'uc-' + id, title: { applepay: 'Apple Pay', googlepay: 'Google Pay' }[id] }));
    if (a && a.key === 'antom') m.push({ id: 'alipay', title: 'Alipay' });
    if (s.hasPaypal) m.push({ id: 'paypal', title: 'PayPal' });
    if (s.klarnaDirect) m.push({ id: 'klarna', title: 'Klarna' });
    if (s.amazonOption) m.push({ id: 'amazonpay', title: 'Amazon Pay' });
    return m;
  }
  function pPreview(country) {
    const s = pPreviewState(country);
    const a = s.a;
    const order = { applepay: 0, googlepay: 1, link: 2, amazonpay: 3, klarna: 4 };
    const wallets = s.express.slice().sort((x, y) => (order[x] ?? 9) - (order[y] ?? 9));
    const methods = pPreviewMethods(s);
    const tiles = [];
    const tile = (cls, inner) => '<div class="b ' + cls + '">' + inner + '</div>';
    const WALLET = {
      applepay: () => tile('dark', payImg('applepay-mark-white.svg', 17)),
      googlepay: () => tile('dark', payImg('googlepay-mark-white.svg', 17)),
      link: () => tile('link', payImg('link-mark.svg', 17)),
      amazonpay: () => tile('amz', payImg('amazonpay-mark.svg', 17)),
      klarna: () => tile('kl', payImg('klarna-mark.svg', 13)),
    };
    if (s.shopPayOn) tiles.push(tile('shop full', payImg('shoppay-express.svg', 15)));
    if (s.hasPaypal) tiles.push(tile('pp', payImg('paypal-logo.svg', 16)));
    if (s.venmoOn) tiles.push(tile('venmo', '<i>venmo</i>'));
    if (s.amazonBuyNow) tiles.push(tile('amz', payImg('amazonpay-mark.svg', 17)));
    if (s.sezzleOn) tiles.push(tile('sz', payImg('sezzle.svg?v=20261218fit', 15)));
    if (wallets.length) {
      const w = wallets.map((id) => (WALLET[id] ? WALLET[id]() : '')).join('');
      // Stripe draws its wallets in one Express Checkout Element that spans the row.
      tiles.push(a && a.key === 'stripe' ? '<div class="grp">' + w + '</div>' : w);
    }
    if (!tiles.length && !methods.length) return '<div class="muted" style="text-align:center;padding:24px 0;font-size:13px">' + T('No payment method can take a new checkout for this buyer, so the buyer can\'t enter checkout.', '这位买家没有能接新结账的支付方式，进不了结账。') + '</div>';
    const sel = methods.some((x) => x.id === pPvSel) ? pPvSel : (methods[0] ? methods[0].id : '');
    let html = '<div class="ckx i18n-skip">';
    if (tiles.length) html += '<div class="ckx-exh">Express checkout</div><div class="ckx-ex">' + tiles.join('') + '</div>' + (methods.length ? '<div class="ckx-or">OR</div>' : '');
    if (methods.length) {
      const brands = a && a.key !== 'airwallex' && a.key !== 'checkout'
        ? '<span class="ckx-brands">' + ['visa.svg', 'mastercard.svg', 'diners.svg', 'amex.svg'].map((f) => payImg(f, 18)).join('') + '</span>'
        : '';
      const qrApp = s.qr ? s.qr.label.replace(/\s*\(.*\)$/, '') : '';
      const detail = (id) => {
        if (id === 'card') {
          return '<div class="ckx-dt"><div class="ckx-f"><label>Card number</label><div class="ckx-in">Please enter</div></div>' +
            '<div class="ckx-2"><div class="ckx-f"><label>MM/YY</label><div class="ckx-in">Please enter</div></div><div class="ckx-f"><label>CVC</label><div class="ckx-in">Please enter</div></div></div>' +
            '<div class="ckx-bill"><span class="ckx-chk">✓</span>Use shipping address as billing address</div></div>';
        }
        if (id === 'qr') return '<div class="ckx-msg">Click Pay now, then scan the QR code with your ' + esc(qrApp) + ' app.</div>';
        if (id === 'paypal') return '<div class="ckx-msg">You\'ll be redirected to PayPal to complete your purchase</div>';
        if (id === 'klarna') return '<div class="ckx-msg">You\'ll continue with Klarna to choose how to pay</div>';
        if (id === 'amazonpay') return '<div class="ckx-msg">Complete your purchase using the Amazon Pay payment button.</div>';
        if (id.indexOf('uc-') === 0) return '<div class="ckx-msg">Complete your purchase using the ' + esc(methods.find((x) => x.id === id).title) + ' payment button.</div>';
        return '';
      };
      html += '<div class="ckx-h">Payment</div><div class="ckx-list">' + methods.map((x) => {
        const on = x.id === sel;
        const logo = x.id === 'card' ? brands : x.id === 'paypal' ? payImg('paypal-logo.svg', 12) : x.id === 'klarna' ? payImg('klarna.svg', 20) : '';
        return '<div class="m' + (on ? ' sel' : '') + '"><div class="hd" data-pv-pick="' + esc(x.id) + '"><span class="ckx-radio"></span><strong>' + esc(x.title) + '</strong>' + logo + '</div>' + (on ? detail(x.id) : '') + '</div>';
      }).join('') + '</div>';
      if (sel === 'paypal') html += '<div class="ckx-pay pp">' + payImg('paypal-logo.svg', 18) + '</div>';
      else if (sel === 'amazonpay') html += '<div class="ckx-pay amz">' + payImg('amazonpay-mark.svg', 19) + '</div>';
      else if (sel.indexOf('uc-') === 0) html += '<div class="ckx-pay wal">' + payImg(sel.slice(3) + '-mark-white.svg', 18) + '</div>';
      else html += '<div class="ckx-pay">Pay now</div>';
    }
    return html + '</div>';
  }
  // Why this buyer sees these methods. Only the lines that apply are shown.
  function pPreviewWhy(country) {
    const s = pPreviewState(country);
    const r = s.r;
    const a = s.a;
    const lines = [];
    const add = (en, zh) => lines.push('<p>' + esc(pL(en, zh)) + '</p>');
    // When the override's accounts can't take the checkout, cards come from the default; say that, not the override.
    const where = r.fell
      ? pL('Default · country override can\'t take it', '默认 · 国家例外接不了')
      : r.override
      ? pL('Country override · ' + pCountriesText(r.override.countries, 3), '国家例外 · ' + pCountriesText(r.override.countries, 3))
      : pL('Default · no country override', '默认 · 没有命中国家例外');
    const cardValue = a ? esc(a.name) : esc(pL('None available', '当前不可收款'));
    const skipLine = (x) => { const t = pSkipSentence(x, r.ccy); if (t) lines.push('<p>' + esc(t) + '</p>'); };
    if (r.fell) {
      r.fell.skipped.forEach(skipLine);
      add('Nothing in this override can take the checkout, so cards fall back to the default.', '这条例外里的账户都接不了，银行卡改走默认。');
    }
    if (r.pick.skipped && r.pick.skipped.length && (!r.fell || r.pick.acct)) {
      r.pick.skipped.forEach(skipLine);
      if (a && r.pick.mode === 'priority') add(a.name + ' takes cards as the next account in order.', '按顺序改由 ' + a.name + ' 接银行卡。');
      if (a && r.pick.mode === 'percent') add('Its share goes to the other accounts in this split.', '它的比例分给这组里其余账户。');
    }
    if (a && r.pick.mode === 'percent' && r.pick.others && r.pick.others.length) {
      add('Split by percentage. This preview shows the largest share, ' + r.pick.share + '%. The rest goes to ' + r.pick.others.map((o) => o.a.name + ' ' + o.share + '%').join(', ') + '.',
        '按比例分配。预览展示最大份额 ' + r.pick.share + '%，其余分给 ' + r.pick.others.map((o) => o.a.name + ' ' + o.share + '%').join('、') + '。');
      // The PayPal button follows the account in the buyer's share, so a split with an extra PayPal account shows two sources.
      const exIn = [a].concat(r.pick.others.map((o) => o.a)).filter(pIsExtraPaypal).map((x) => x.name);
      if (exIn.length) {
        add('Buyers in the ' + exIn.join(' or ') + ' share get the PayPal button and Venmo from that account; buyers in the other shares ' + (D.payments.paypal.connected ? 'get them from your main PayPal account.' : 'don\'t see them.'),
          '分到 ' + exIn.join(' 或 ') + ' 的买家，PayPal 按钮和 Venmo 来自那个账户；分到其他账户的买家' + (D.payments.paypal.connected ? '看到的来自主 PayPal 账户。' : '看不到它们。'));
      }
    }
    if (!a) add('No card account can take a new checkout here, so card payment isn\'t shown.', '没有银行卡账户能接新结账，这里不展示银行卡。');
    if (a) {
      const ex = s.express.map((id) => ({ applepay: 'Apple Pay', googlepay: 'Google Pay', link: 'Link', amazonpay: 'Amazon Pay', klarna: 'Klarna' }[id] || id));
      if (ex.length) add(ex.join(', ') + (ex.length > 1 ? ' follow ' : ' follows ') + a.name + '.', ex.join('、') + ' 跟随 ' + a.name + '。');
      else if (!s.underCard.length && a.key !== 'antom') add(a.name + ' has no Apple Pay or Google Pay, so buyers here don\'t see them.', a.name + ' 没有 Apple Pay 和 Google Pay，这里的买家看不到。');
      if (a.key === 'paypal_cards' && s.express.indexOf('googlepay') >= 0) add('Google Pay from PayPal is hidden automatically when the checkout includes a subscription product.', '结账含订阅商品时，PayPal 的 Google Pay 会自动隐藏。');
      if (s.amazonDeferred) add('Amazon Pay from ' + a.name + ' steps aside for your own Amazon Pay account.', a.name + ' 的 Amazon Pay 让位给你自己的 Amazon Pay 账户。');
    }
    if (s.qr) add(s.qr.label + ' uses ' + s.qr.acct.name + ', whichever account takes cards.', s.qr.label + ' 走 ' + s.qr.acct.name + '，不跟随银行卡账户。');
    if (s.qrSkipped) add(pWhySentence(s.qrSkipped.acct) + ' ' + pL(s.qrSkipped.label + ' is hidden.', s.qrSkipped.label + ' 暂不展示。'), pWhySentence(s.qrSkipped.acct) + ' ' + pL(s.qrSkipped.label + ' is hidden.', s.qrSkipped.label + ' 暂不展示。'));
    if (s.ppFrom && !s.ppAltRuled) add('The PayPal button' + (s.venmoOn ? ' and Venmo come' : ' comes') + ' from ' + s.ppFrom.name + ', the PayPal account that takes this buyer\'s cards.', 'PayPal 按钮' + (s.venmoOn ? '和 Venmo ' : '') + '来自 ' + s.ppFrom.name + '，即接这位买家银行卡的 PayPal 账户。');
    if (s.ppAltRuled) add('The PayPal button from ' + s.ppFrom.name + ' is hidden here by its country setting.', '按 ' + s.ppFrom.name + ' 的国家设置，这里不出它的 PayPal 按钮。');
    if (s.venmoOn) add('Venmo is included for buyers in the United States.', '美国买家同时可见 Venmo。');
    // Independent methods that are connected but hidden for this buyer.
    const P = D.payments;
    const capped = (key) => pWalletOn(key) && pCapWhy(PAY_WALLET[key].holder());
    ['paypal', 'shoppay', 'klarna_direct', 'amazonpay', 'sezzle'].forEach((key) => {
      if (!capped(key) || (key === 'paypal' && s.ppFrom)) return;
      const w = pWalletAcct(key);
      lines.push('<p>' + esc(pWhySentence(w) + ' ' + pL(w.name + ' is hidden.', w.name + ' 暂不展示。')) + '</p>');
    });
    // Hidden by the merchant's own country setting. When a cap also applies, the cap line above is enough.
    ['paypal', 'shoppay', 'klarna_direct', 'amazonpay', 'sezzle'].forEach((key) => {
      if (capped(key) || !s.ruledOut[key] || (key === 'paypal' && s.ppFrom)) return;
      const n = PAY_WALLET[key].name;
      const inEn = /^(United |Netherlands|Philippines|Czech Republic)/.test(country) ? 'the ' + country : country;
      add(n + ' is hidden for buyers in ' + inEn + ' by your country setting.' + (key === 'amazonpay' && s.amazonRuled ? ' Amazon Pay from ' + a.name + ' is hidden too.' : ''),
        '按你的国家设置，' + pCountry(country) + '的买家看不到 ' + n + '。' + (key === 'amazonpay' && s.amazonRuled ? a.name + ' 的 Amazon Pay 也一起隐藏。' : ''));
    });
    if (P.klarna.directConnected && !capped('klarna_direct') && !s.ruledOut.klarna_direct) {
      if (!s.klarnaHere) add(pCountry(country) + ' is outside Klarna coverage.', pCountry(country) + '不在 Klarna 覆盖范围。');
      else if (s.klarnaCcyBlocked) add('Your Klarna account doesn\'t list ' + s.ccy + ', so Klarna is hidden.', '你的 Klarna 账户没有勾选 ' + s.ccy + '，Klarna 暂不展示。');
    }
    if (pWalletOn('sezzle') && !capped('sezzle') && !s.ruledOut.sezzle && !s.sezzleOn) add('Sezzle shows only on USD and CAD orders.', 'Sezzle 只在 USD 和 CAD 订单出现。');
    if (pWalletOn('amazonpay') && !capped('amazonpay') && !s.ruledOut.amazonpay) {
      const region = AMAZON_REGION[P.amazonPay.region] || AMAZON_REGION.na;
      if (!s.amazonOption) add('Your ' + region[0] + ' Amazon Pay account can\'t charge ' + s.ccy + ', so Amazon Pay is hidden.', '你的 Amazon Pay 账户（' + region[1] + '）不能收 ' + s.ccy + '，Amazon Pay 暂不展示。');
      else if (!s.amazonBuyNow) add('Amazon Pay Buy Now stays in ' + s.ledger + ', so only Amazon Pay under Cards shows. Buyers pay with Visa or Mastercard.', 'Amazon Pay 的 Buy Now 只收 ' + s.ledger + '，这里只出现卡选项下方的 Amazon Pay，买家只能用 Visa 或 Mastercard 付。');
    }
    return '<div class="why"><div class="why-row"><span class="k">' + T('Cards', '银行卡') + '</span><b class="i18n-skip">' + cardValue + '</b></div>' +
      // Which part of card routing picked the account: the default, or the country override this buyer falls in.
      '<div class="why-row"><span class="k">' + T('Routing', '分配') + '</span><span class="i18n-skip">' + esc(where) + '</span></div>' +
      '<div class="why-row"><span class="k">' + T('Currency', '订单币种') + '</span><span class="i18n-skip">' + esc(s.ccy) + '</span></div>' +
      '<div class="i18n-skip">' + lines.join('') + '</div></div>';
  }
  function pPreviewCol() {
    const R = pRouting();
    const country = R.previewCountry || 'United States';
    const options = PAY_COUNTRIES.map((c) => '<option value="' + esc(c[0]) + '"' + (c[0] === country ? ' selected' : '') + '>' + esc(pL(c[0], c[1])) + '</option>').join('');
    return '<div class="preview-col"><label class="pv-country">' + T('Buyer country', '买家国家') + '<select data-pv-country class="i18n-skip">' + options + '</select></label>' +
      '<div class="phone"><div class="phone-notch"></div><div class="ck-h">Checkout · methods buyers see</div>' + pPreview(country) + '</div>' +
      '<div class="pv-note">This preview reflects configured processors, PayPal, Klarna, Shop Pay, Amazon Pay, and Sezzle.</div>' +
      pPreviewWhy(country) + '</div>';
  }

  function pReco() {
    if (D.payments.phase !== 2) return '';
    return '<div class="reco"><div class="star">★</div><div style="flex:1"><div style="font-weight:700;font-size:14px;color:var(--ink)">BestShopio Payments <span class="pill pill-blue" style="margin-left:6px"><span class="dot"></span>Coming soon</span></div><div class="sec-sub" style="margin:3px 0 0">Platform acquiring — one-click setup, instant settlement, smart routing + retries behind the scenes. No account of your own needed.</div></div><button class="btn btn-gray" disabled style="opacity:.6;cursor:default">Coming soon</button></div>';
  }

  // Set the default card account — confirm dialog (reuses SPA modal()).
  // In a percentage split there is no single default, so the routing editor opens instead.
  const PAY_SWITCH_IMPACT = {
    paypal_cards: 'Cards will move to PayPal. Apple Pay and Google Pay will appear only after the PayPal account, checkout domain, and buyer environment are eligible. Google Pay is hidden automatically when the checkout includes a subscription product.',
    nmi: 'Apple Pay and Google Pay appear under Cards. They do not support subscriptions or additional charges. PayPal Wallet and Klarna are not affected.',
    antom: 'Cards move to Antom. Alipay and other wallets from this account appear by buyer country. Apple Pay and Google Pay from the previous processor no longer appear.',
    oceanpay: 'Google Pay appears under Cards and supports subscriptions and additional charges. Apple Pay is not integrated. PayPal Wallet and Klarna are not affected.',
    tazapay: 'Apple Pay and Google Pay will no longer appear. Tazapay is hidden on subscription checkouts and does not support post-purchase one-click charges. Local QR payments are set under Independent payment methods.',
    square: 'Apple Pay and Google Pay appear in Express Checkout. They are hidden on subscription checkouts and don\'t support post-purchase one-click charges. PayPal Wallet and Klarna are not affected.',
    poynt: 'Apple Pay and Google Pay appear in Express Checkout. They are hidden on subscription checkouts and don\'t support post-purchase one-click charges. PayPal Wallet and Klarna are not affected.',
    whop: 'Whop renders Apple Pay and Google Pay with its card form when the buyer\'s device supports them. Subscriptions and post-purchase charges use the saved payment method. PayPal Wallet and Klarna are not affected.',
  };
  function pConfirmSwitch(id) {
    const R = pRouting();
    if (pRouteMode(R.default) === 'percent') { pOpenRoute('default'); return; }
    const cur = pPrimary(); const p = pAcct(id);
    if (!p) return;
    // PayPal names the account and, for an extra PayPal account, says the PayPal button and Venmo move with the cards.
    const ppImpact = p.key !== 'paypal_cards' ? '' : pL(
      'Cards will move to ' + p.name + '.' + (pIsExtraPaypal(p) ? ' Buyers whose cards go to it also get the PayPal button and Venmo from ' + p.name + ', not from your main PayPal account.' : '') +
        ' Apple Pay and Google Pay will appear only after the PayPal account, checkout domain, and buyer environment are eligible. Google Pay is hidden automatically when the checkout includes a subscription product.',
      '银行卡将切换至 ' + p.name + '。' + (pIsExtraPaypal(p) ? '银行卡走它的买家，PayPal 按钮和 Venmo 也改由 ' + p.name + ' 提供，不再来自主 PayPal 账户。' : '') +
        'Apple Pay 和 Google Pay 仅在 PayPal 账户、Checkout 域名和买家环境均符合资格后展示。结账含订阅商品时，Google Pay 会自动隐藏。');
    const impact = ppImpact ? '<div class="dnote i18n-skip" style="margin-top:10px">' + esc(ppImpact) + '</div>'
      : (PAY_SWITCH_IMPACT[p.key] ? '<div class="dnote" style="margin-top:10px">' + PAY_SWITCH_IMPACT[p.key] + '</div>' : '');
    const backupNote = cur && pCardAccts().length > 1
      ? '<div class="i18n-skip" style="font-size:12.5px;margin-top:10px;color:var(--ink-body)">' + esc(pL(cur.name + ' becomes the first backup. Country overrides are not affected.', cur.name + ' 变为第一个备用账户。国家例外不受影响。')) + '</div>'
      : '';
    modal({ title: pL('Set default card account', '设为默认银行卡账户'), width: 460, okText: pL('Set as default', '设为默认'),
      body: '<div style="font-size:13.5px;line-height:1.65;color:var(--ink-body)">Cards and Express Checkout at checkout will switch processor. The payment methods buyers see may change accordingly.</div><div class="i18n-skip" style="font-size:13px;margin-top:8px"><b>' + esc(cur ? cur.name : '—') + '</b> → <b>' + esc(p.name) + '</b></div>' + impact + backupNote + '<div class="muted" style="font-size:12px;margin-top:10px">Switch during off-peak hours; in-flight transactions are unaffected.</div>',
      onOk: (m, close) => {
        const ms = pRouteMembers(R.default).filter((x) => x.accountId !== id);
        R.default = { mode: 'priority', members: [{ accountId: id, weight: 100 }].concat(ms) };
        close(); renderPayments(); toast('Switched successfully');
      } });
  }

  // Independent methods: one connection each, outside card routing. Each keeps its own caps.
  const PAY_WALLET = {
    paypal: { name: 'PayPal', holder: () => D.payments.paypal },
    shoppay: { name: 'Shop Pay', holder: () => D.payments.shopPay },
    klarna_direct: { name: 'Klarna', holder: () => D.payments.klarna, flag: 'directConnected' },
    amazonpay: { name: 'Amazon Pay', holder: () => D.payments.amazonPay },
    sezzle: { name: 'Sezzle', holder: () => D.payments.sezzle },
  };
  function pWalletOn(key) { const w = PAY_WALLET[key]; const hd = w && w.holder(); return !!(hd && hd[w.flag || 'connected']); }
  // The wallet as an "account" for cap tags and sentences, which read a.name.
  function pWalletAcct(key) { const w = PAY_WALLET[key]; return Object.assign({}, w.holder() || {}, { name: w.name }); }
  function pIsConnected(key) { if (key === 'paypal_cards') return !!pPaypalCards(); if (PAY_WALLET[key]) return pWalletOn(key); return pInstCount(key) > 0; }
  function pEntName(key) { if (key === 'paypal_cards') return 'PayPal'; if (PAY_WALLET[key]) return PAY_WALLET[key].name; const p = pInst(key); return p ? p.name : ''; }
  const PAY_MANUAL_WEBHOOK = { nmi: true, braintree: true };
  // NMI asks for the webhook's signing key back, so its note differs from Braintree's.
  const PAY_MANUAL_WEBHOOK_NOTE = {
    nmi: {
      en: 'Create a webhook under Settings > Webhooks in your NMI dashboard, paste this URL, then copy its signing key into Webhook secret above.',
      zh: '请到 NMI 后台的 Settings > Webhooks 创建 Webhook 并粘贴此地址，再把它的签名密钥复制到上方的 Webhook secret。',
    },
  };
  const PAY_CONNECTED_WEBHOOK = {
    amazonpay: {
      en: 'Amazon Pay has no API to register it: paste this URL as the Merchant URL under Settings > Integration Settings > Instant Notifications in Seller Central (switch Seller Central to the same Sandbox / Production environment first). Also add your checkout domain under Integration Central > JavaScript Origins.',
      zh: 'Amazon Pay 没有注册接口：请在 Seller Central 的 Settings > Integration Settings > Instant Notifications 把此地址填为 Merchant URL（先把 Seller Central 切到相同的 Sandbox / Production 环境）。同时在 Integration Central > JavaScript Origins 添加你的结账域名。',
    },
    sezzle: {
      en: 'Registered automatically when you save, including order and tokenization events. Save again to re-register.',
      zh: '保存时自动注册，包含订单和支付方式保存（tokenization）事件。再次保存会重新注册。',
    },
    tazapay: {
      en: 'Add this URL under Settings > Webhooks in your Tazapay dashboard and paste its secret token above. Payments complete without it, but refund updates rely on it.',
      zh: '请到 Tazapay 后台的 Settings > Webhooks 添加此地址，并把对应的 secret token 粘贴到上方。不配置也能完成支付，但退款状态更新依赖它。',
    },
    square: {
      en: 'Registered automatically in your Square application when you save. If the signature key above stays empty, add this URL under Webhooks in the Square Developer Console (payment.updated, refund.updated) and paste its signature key above.',
      zh: '保存后会自动注册到你的 Square 应用。如果上方的签名密钥仍为空，请到 Square Developer Console 的 Webhooks 添加此地址（payment.updated、refund.updated），并把签名密钥粘贴到上方。',
    },
    poynt: {
      en: 'Registered automatically in your GoDaddy Payments business when you save, together with the Apple Pay domain. Payments complete without it, but refund and settlement updates rely on it.',
      zh: '保存后会连同 Apple Pay 域名一起自动注册到你的 GoDaddy Payments 商户。不配置也能完成支付，但退款和结算状态更新依赖它。',
    },
    oceanpay: {
      slug: 'oceanpayment',
      en: 'Create a webhook in your Oceanpayment dashboard and paste this URL. We will receive payment results automatically after it is saved.',
      zh: '请到 Oceanpayment 后台创建 Webhook 并粘贴此地址。保存后我们会自动接收支付结果。',
    },
  };
  const PAY_WEBHOOK_HOST = 'https://api.bestcheckout.com';
  const PAY_WEBHOOK_TOKEN = {
    nmi: '7c2a91e04b8d4f16a3e55c8f0d12b476', braintree: 'b9e14c70a2f84d3bb6c018e5a47d9f21',
    tazapay: 'c4e8a1d07b2f49e6a5c318d0f6b74a92', square: '8d21f0ab64c547e19a3e5b70c2d84f16', poynt: 'e7a93c5b18d046f2b4e60a91c3f75d28',
    oceanpay: 'b6e24d81c0a54f3ab7d918e6c5f40a37', amazonpay: '3fa7c2d90e1b48a6b5d2e7f04c9a1b63', sezzle: 'd08b5e3a7c2f41e9a6b1c4d7e92f0a58',
  };
  function pEnsureWebhookToken(key, acct) {
    if (!acct) return PAY_WEBHOOK_TOKEN[key] || (key + 'webhook');
    if (!acct.webhookToken) {
      const firstOfKind = (D.payments.accounts || []).filter((x) => x.key === key)[0];
      acct.webhookToken = (!firstOfKind || firstOfKind === acct) && PAY_WEBHOOK_TOKEN[key]
        ? PAY_WEBHOOK_TOKEN[key]
        : Array.from({ length: 32 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
    }
    return acct.webhookToken;
  }
  function pWebhookUrl(key, acct) {
    const spec = PAY_CONNECTED_WEBHOOK[key];
    const slug = (spec && spec.slug) || key;
    return PAY_WEBHOOK_HOST + '/web/api/' + slug + '/webhook/' + pEnsureWebhookToken(key, acct);
  }
  function pWebhookBox(key, acct, noteEn, noteZh) {
    return '<div class="i18n-skip" style="margin:8px 0 14px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px">' +
        '<div style="font-size:13px;font-weight:600;color:var(--ink)">' + pL('Webhook URL', 'Webhook 地址') + '</div>' +
        '<button type="button" class="btn btn-default" data-copy-webhook style="height:28px;padding:0 10px;font-size:12px">' + pL('Copy', '复制') + '</button></div>' +
      '<div style="font-size:12px;line-height:1.5;word-break:break-all;background:#f6f7fb;border:1px solid var(--ctl);border-radius:8px;padding:9px 11px;color:var(--ink)">' + esc(pWebhookUrl(key, acct)) + '</div>' +
      '<div class="muted" style="font-size:12px;margin-top:6px;line-height:1.55">' + esc(pL(noteEn, noteZh)) + '</div></div>';
  }
  function pWebhookNote(key, connected, acct) {
    if (PAY_CONNECTED_WEBHOOK[key]) {
      if (!connected) return '';
      const note = PAY_CONNECTED_WEBHOOK[key];
      return pWebhookBox(key, acct, note.en, note.zh);
    }
    if (!PAY_MANUAL_WEBHOOK[key]) return '';
    // Live Connect NMI has no webhook note yet. The URL appears after the merchant connects.
    if (key === 'nmi' && !connected) return '';
    const name = pEntName(key);
    if (!connected) {
      return '<div class="i18n-skip muted" style="font-size:12.5px;margin:4px 0 14px;line-height:1.55">' +
        esc(pL(
          'After you connect, we will show a webhook URL. Create a webhook in the ' + name + ' dashboard with that URL. We will receive payment results automatically.',
          '连接成功后，这里会给出 Webhook 地址。请到 ' + name + ' 后台创建 Webhook 并粘贴该地址，我们会自动接收支付结果。'
        )) + '</div>';
    }
    const manual = PAY_MANUAL_WEBHOOK_NOTE[key];
    return pWebhookBox(key, acct,
      manual ? manual.en : 'Create a webhook in your ' + name + ' dashboard and paste this URL. We will receive payment results automatically after it is saved.',
      manual ? manual.zh : '请到 ' + name + ' 后台创建 Webhook 并粘贴此地址。保存后我们会自动接收支付结果。');
  }
  function pModeFields(selected, custom) {
    const live = pL('Live', '正式');
    const sandbox = pL('Sandbox', '沙盒');
    const hint = custom && custom.en
      ? pL(custom.en, custom.zh || custom.en)
      : pL(
        'Sandbox is for test payments only. Bind the payment provider\'s sandbox merchant account. Switch to Live before accepting real customer payments.',
        '沙盒仅用于测试支付收单，需绑定该支付机构的沙盒商户账号。向买家正式收款前，请切换到正式模式。'
      );
    return '<div class="i18n-skip" style="margin:8px 0 4px"><div style="font-size:13px;font-weight:600;color:var(--ink);margin-bottom:8px">' + pL('Mode', '模式') + ' <span style="color:var(--err)">*</span></div>' +
      '<div style="display:flex;gap:22px;align-items:center;font-size:13px;color:var(--ink-body)">' +
        '<label style="display:inline-flex;align-items:center;gap:7px;cursor:pointer"><input type="radio" name="payment-mode" data-payment-mode value="live"' + (selected !== 'sandbox' ? ' checked' : '') + '> ' + live + '</label>' +
        '<label style="display:inline-flex;align-items:center;gap:7px;cursor:pointer"><input type="radio" name="payment-mode" data-payment-mode value="sandbox"' + (selected === 'sandbox' ? ' checked' : '') + '> ' + sandbox + '</label></div>' +
      '<div class="muted" style="font-size:12px;margin-top:8px;line-height:1.55">' + hint + '</div></div>';
  }
  // Daily and monthly caps (USD). Empty means no cap.
  function pCapFields(holder) {
    const one = (k, labelEn, labelZh, usedKey, usedEn, usedZh) => {
      const v = holder && holder[k] != null ? String(holder[k]) : '';
      const used = holder && holder[k] != null
        ? '<div class="muted" style="font-size:12px;margin-top:4px">' + esc(pL(usedEn + pMoney(holder[usedKey]), usedZh + pMoney(holder[usedKey]))) + '</div>'
        : '';
      return '<div style="flex:1;min-width:180px"><div style="font-size:13px;font-weight:600;color:var(--ink);margin-bottom:6px">' + esc(pL(labelEn, labelZh)) + '</div>' +
        '<input class="input" data-cap="' + k + '" inputmode="decimal" placeholder="' + esc(pL('No cap', '不限额')) + '" value="' + esc(v) + '">' + used + '</div>';
    };
    return '<div class="i18n-skip" style="margin:6px 0 12px"><div style="display:flex;gap:12px;flex-wrap:wrap">' +
      one('dailyCap', 'Daily cap (USD)', '日额度（USD）', 'todayVolume', 'Used today: ', '今日已用：') +
      one('cap', 'Monthly cap (USD)', '月额度（USD）', 'monthVolume', 'Used this month: ', '本月已用：') + '</div>' +
      '<div data-perr="cap" style="min-height:18px;font-size:12px;color:var(--err);margin-top:3px"></div>' +
      '<div class="muted" style="font-size:12px;line-height:1.55">' + esc(pL(
        'Leave empty for no cap. Caps are checked when a buyer opens checkout: once one is reached, new buyers don\'t see this account\'s methods. Buyers already in checkout can still pay, even if this takes it over the cap. Upsells on an approved order and renewals already on this account continue here.',
        '留空表示不限额。额度在买家进入结账时判断：用满后，新进入的买家看不到这个账户的支付方式。已经进入结账的买家照常付款，即使这笔付完会超出额度。已批准订单的追加扣款和已在这个账户上的续费仍走这里。')) + '</div></div>';
  }
  function pReadCaps(m) {
    const out = {}; let bad = false;
    m.querySelectorAll('[data-cap]').forEach((inp) => {
      const raw = (inp.value || '').trim().replace(/,/g, '');
      inp.style.borderColor = '';
      if (!raw) { out[inp.dataset.cap] = null; return; }
      const n = Number(raw);
      if (!isFinite(n) || n < 0) { bad = true; inp.style.borderColor = 'var(--err)'; return; }
      out[inp.dataset.cap] = n;
    });
    const err = m.querySelector('[data-perr="cap"]');
    if (err) err.textContent = bad ? pL('Enter 0 or more, or leave it empty for no cap.', '请输入 0 或以上的金额，留空表示不限额。') : '';
    return bad ? null : out;
  }

  // ---------------------------------------------------------------------------
  // Connect / manage. Card institutions create one account per connection, so
  // the same institution can be connected again as another account.
  // 仅 Braintree / NMI 需要商家把 Webhook 地址贴回支付机构后台。
  // ---------------------------------------------------------------------------
  function pDisconnectWallet(key) {
    const w = PAY_WALLET[key]; const hd = w && w.holder();
    if (hd) { hd[w.flag || 'connected'] = false; delete hd.countryRule; }   // reconnecting starts from All countries
    pPruneRoutes();
  }
  // "<Provider> supported currencies": chips plus a search box. Empty means not limited.
  function pCcyField(name) {
    return '<div style="margin:4px 0 12px;position:relative"><div style="font-size:13px;font-weight:600;color:var(--ink);margin-bottom:6px" class="i18n-skip">' + esc(pL(name + ' supported currencies', name + ' 支持的币种')) + '</div>' +
      '<div class="ccy-box" data-ccy-box><span class="ccy-chips" data-ccy-chips></span><input class="i18n-skip" data-ccy-q autocomplete="off" aria-label="' + esc(pL('Search currencies', '搜索币种')) + '"></div>' +
      '<div class="ccy-drop" data-ccy-drop hidden></div>' +
      '<div class="muted" style="font-size:12px;margin-top:6px;line-height:1.55">Published currencies for this provider. This list is not limited to currencies enabled on the shop.</div></div>';
  }
  function pBindCcy(m, draft) {
    const box = m.querySelector('[data-ccy-box]');
    if (!box) return;
    const chips = box.querySelector('[data-ccy-chips]');
    const q = box.querySelector('[data-ccy-q]');
    const drop = m.querySelector('[data-ccy-drop]');
    const all = (D.currency && D.currency.list) || [];
    const matches = () => {
      const s = q.value.trim().toLowerCase();
      return all.filter((r) => draft.currencies.indexOf(r.code) < 0 && (!s || r.code.toLowerCase().indexOf(s) >= 0 || r.name.toLowerCase().indexOf(s) >= 0)).slice(0, 8);
    };
    const list = () => {
      const ms = matches();
      drop.innerHTML = ms.length
        ? ms.map((r) => '<div class="ccy-opt" data-ccy-add="' + esc(r.code) + '"><b class="i18n-skip">' + esc(r.code) + '</b><span>' + esc(r.name) + '</span></div>').join('')
        : '<div class="ccy-none i18n-skip">' + esc(pL('No matching currency', '没有匹配的币种')) + '</div>';
      drop.querySelectorAll('[data-ccy-add]').forEach((o) => o.onmousedown = (e) => { e.preventDefault(); add(o.dataset.ccyAdd); });
      if (window.I18N && window.I18N.apply) window.I18N.apply(drop);
    };
    const paint = () => {
      chips.innerHTML = draft.currencies.map((c) => '<span class="ccy-chip i18n-skip">' + esc(c) + '<button type="button" data-ccy-rm="' + esc(c) + '" aria-label="' + esc(pL('Remove ' + c, '移除 ' + c)) + '">×</button></span>').join('');
      q.placeholder = draft.currencies.length ? '' : pL('Select currencies', '选择币种');
      chips.querySelectorAll('[data-ccy-rm]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); draft.currencies = draft.currencies.filter((x) => x !== b.dataset.ccyRm); paint(); if (!drop.hidden) list(); });
    };
    const add = (c) => { if (c && draft.currencies.indexOf(c) < 0) draft.currencies.push(c); q.value = ''; paint(); list(); };
    box.onclick = () => q.focus();
    q.onfocus = () => { list(); drop.hidden = false; };
    q.onblur = () => { drop.hidden = true; };
    q.oninput = () => { list(); drop.hidden = false; };
    // Enter picks the first match instead of saving the dialog.
    q.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); const ms = matches(); if (ms[0]) add(ms[0].code); }
      else if (e.key === 'Backspace' && !q.value && draft.currencies.length) { draft.currencies.pop(); paint(); list(); }
      else if (e.key === 'Escape') { e.stopPropagation(); q.blur(); }
    });
    paint();
  }
  // A newly connected live card account joins the end of the default order as its last backup,
  // so connecting a second account protects checkout without extra setup. Left out of card routing:
  //   sandbox accounts, which live checkouts skip anyway;
  //   Tazapay, which many merchants connect only for local QR, and whose cards don't support subscriptions;
  //   a default that splits by percentage, where a new member would quietly change the shares.
  // Returns 'default' (first card account), 'backup', or '' when the account was left out.
  function pJoinDefault(id, mode, key) {
    const R = pRouting();
    if (!pRouteMembers(R.default).length) { R.default = { mode: 'priority', members: [{ accountId: id, weight: 100 }] }; return 'default'; }
    if (mode === 'sandbox' || key === 'tazapay' || pRouteMode(R.default) === 'percent') return '';
    if (R.default.members.some((m) => m.accountId === id)) return '';
    R.default.members.push({ accountId: id, weight: 100 });
    return 'backup';
  }
  // Says where a new card account went, so the merchant knows the default order changed.
  function pConnectedToast(id, joined) {
    const a = id && pAcct(id);
    if (joined !== 'backup' || !a) { toast('Connected successfully'); return; }
    const n = pRouteMembers(pRouting().default).length - 1;
    toast(pL(a.name + ' is now backup ' + n + ' for cards. Change the order in card routing.', a.name + ' 已加为第 ' + n + ' 个备用账户，可在分配里调整顺序。'), 'success', 4500);
  }
  function pOpenConnect(key, acctId) {
    const wallet = PAY_WALLET[key] || null;
    const isCard = !wallet;
    let account = isCard && acctId ? pAcct(acctId) : null;
    const connected = isCard ? !!account : pIsConnected(key);
    const inst = pInst(key);
    const instName = pInstName(key);
    const ppExtra = key === 'paypal_cards';
    const holder = isCard ? account : wallet.holder();
    const nth = pInstCount(key);
    const name = isCard ? (account ? account.name : instName) : pEntName(key);
    const draft = {
      qrMethods: account ? (account.qrMethods || []).slice() : [], domainFile: account ? account.domainFile : '',
      currencies: ((holder && holder.currencies) || []).slice(),
      rule: (() => {
        const r = pRule(holder);
        return { mode: r ? r.mode : 'all', countries: r ? r.countries.slice() : [], q: '' };
      })(),
    };
    const spec = PAY_FORMS[ppExtra ? 'paypal' : key] || { fields: [{ k: 'k1', label: 'API key' }, { k: 'k2', label: 'Secret' }] };
    let body = '';
    if (spec.desc) body += '<div class="muted" style="font-size:13px;margin-bottom:12px;line-height:1.5">' + esc(spec.desc) + '</div>';
    if (isCard) {
      // A new account takes the next number no account uses yet (PayPal 3 when PayPal 2 is the only PayPal left).
      // "PayPal" alone is kept for the main PayPal account, so an extra one starts at 2.
      let defName = account ? account.name : instName;
      if (!account && (nth || ppExtra)) {
        const taken = pCardAccts().map((x) => x.name.toLowerCase());
        let n = Math.max(nth + 1, 2);
        while (taken.indexOf((instName + ' ' + n).toLowerCase()) >= 0) n++;
        defName = instName + ' ' + n;
      }
      body += '<div class="i18n-skip" style="margin-bottom:4px"><div style="font-size:13px;font-weight:600;color:var(--ink);margin-bottom:6px">' + esc(pL('Account name', '账户名称')) + ' <span style="color:var(--err)">*</span></div>' +
        '<input class="input" data-acct-name value="' + esc(defName) + '" placeholder="' + esc(pL('Please enter an account name', '请输入账户名称')) + '">' +
        '<div class="muted" style="font-size:12px;line-height:1.5;margin-top:4px">' + esc(pL('Shown in Payments and card routing. Buyers do not see it.', '只在支付服务和银行卡分配里显示，买家看不到。')) + '</div>' +
        '<div data-perr="acctname" style="min-height:18px;font-size:12px;color:var(--err);margin-top:3px"></div></div>';
    }
    const fieldHtml = (f) => {
      const learn = f.learn ? '<a href="' + f.learn + '" target="_blank" style="font-size:12px;color:var(--brand);font-weight:400">Learn more</a>' : '';
      const star = f.optional ? '' : ' <span style="color:var(--err)">*</span>';
      if (f.type === 'radio') {
        const cur = (holder && holder[f.store]) || f.options[0].v;
        return '<div style="margin-bottom:14px"><div style="font-size:13px;font-weight:600;color:var(--ink);margin-bottom:8px">' + esc(f.label) + star + '</div>' +
          '<div style="display:flex;gap:8px 20px;flex-wrap:wrap;font-size:13px;color:var(--ink-body)">' +
          f.options.map((o) => '<label style="display:inline-flex;align-items:center;gap:7px;cursor:pointer"><input type="radio" name="pf-' + f.k + '" data-pr="' + f.k + '" value="' + esc(o.v) + '"' + (o.v === cur ? ' checked' : '') + '> ' + esc(o.label) + '</label>').join('') + '</div>' +
          (f.hint ? '<div class="muted" style="font-size:12px;line-height:1.5;margin-top:8px">' + esc(f.hint) + '</div>' : '') + '</div>';
      }
      const placeholder = f.placeholder || ('Please enter ' + f.label);
      const saved = connected && !f.optional;
      const control = f.type === 'textarea'
        ? '<textarea class="input" data-pf="' + f.k + '" placeholder="' + esc(placeholder) + '" style="min-height:96px;padding:8px 11px;resize:vertical;width:100%;box-sizing:border-box">' + (saved ? '•••••••••••• (saved)' : '') + '</textarea>'
        : '<input class="input" data-pf="' + f.k + '" placeholder="' + esc(placeholder) + '"' + (saved ? ' value="•••••••••••• (saved)"' : (f.value ? ' value="' + esc(f.value) + '"' : '')) + ' />';
      const hint = f.hint ? '<div class="muted" style="font-size:12px;line-height:1.5;margin-top:4px">' + esc(f.hint) + '</div>' : '';
      return '<div style="margin-bottom:4px"><div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:600;color:var(--ink);margin-bottom:6px"><span>' + esc(f.label) + star + '</span>' + learn + '</div>' +
        control + hint +
        '<div data-perr="' + f.k + '" style="min-height:18px;font-size:12px;color:var(--err);margin-top:3px"></div></div>';
    };
    body += spec.fields.map(fieldHtml).join('');
    if (spec.checks) {
      body += '<div style="margin:8px 0 12px"><div style="font-size:13px;font-weight:600;color:var(--ink);margin-bottom:8px">' + esc(spec.checksTitle) + '</div>' +
        '<div style="display:flex;flex-direction:column;gap:8px">' +
        spec.checks.map((item) => '<label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;line-height:1.4;color:var(--ink)"><input type="checkbox" data-qr="' + esc(item.k) + '"' + (draft.qrMethods.indexOf(item.k) >= 0 ? ' checked' : '') + ' style="margin-top:2px"> <span>' + esc(item.label) + '</span></label>').join('') +
        '</div>' + (spec.checksNote ? '<div class="muted" style="font-size:12px;margin-top:8px;line-height:1.55">' + esc(spec.checksNote) + '</div>' : '') +
        (key === 'tazapay' ? '<div class="muted i18n-skip" style="font-size:12px;margin-top:4px;line-height:1.55">' + esc(pL('They appear under Independent payment methods, alongside whichever account takes cards.', '它们显示在独立支付方式里，与接银行卡的账户同时出现。')) + '</div>' : '') + '</div>';
    }
    if (spec.file) {
      const file = typeof spec.file === 'string'
        ? { label: spec.file, button: 'Upload ZIP', hint: 'Only .zip files up to 1MB are supported.', accept: '.zip' }
        : spec.file;
      const fileLabel = draft.domainFile || file.button || 'Upload file';
      body += '<div style="margin:' + (file.marginTop || 0) + 'px 0 ' + (file.marginBottom == null ? 4 : file.marginBottom) + 'px"><div style="font-size:13px;font-weight:600;color:var(--ink);margin-bottom:6px">' + esc(file.label) + '</div><button class="btn btn-default" type="button" data-file-upload data-file-accept="' + esc(file.accept || '') + '">' + esc(fileLabel) + '</button>' + (file.hint ? '<div class="muted" style="font-size:11.5px;margin-top:4px;line-height:1.5">' + esc(file.hint) + '</div>' : '') + '</div>';
    }
    if (spec.afterFile) body += spec.afterFile.map(fieldHtml).join('');
    if (spec.currencies) body += pCcyField(spec.currencies);
    body += pCapFields(holder);
    // Independent methods can be limited by buyer country. Card accounts use country overrides instead.
    if (wallet || ppExtra) {
      const RULE_NOTE = {
        paypal: ['Applies to the PayPal button and Venmo. Card payments through PayPal follow card routing; to move them in these countries, add a country override.',
          '作用于 PayPal 按钮和 Venmo。经 PayPal 处理的银行卡按银行卡分配走；要让这些国家的银行卡也不走 PayPal，请添加国家例外。'],
        klarna_direct: ['Klarna still shows only in the countries it covers. This can narrow that list, not extend it.',
          'Klarna 仍只在它覆盖的国家出现。这里只能在覆盖范围内再收窄，不能扩大。'],
        amazonpay: ['Applies to Buy Now and Amazon Pay under the card option. Amazon Pay from the card account (Stripe) is hidden in the same countries.',
          '作用于 Buy Now 和卡选项下方的 Amazon Pay。银行卡账户（Stripe）的 Amazon Pay 在这些国家同样隐藏。'],
      };
      if (ppExtra) RULE_NOTE.paypal_cards = ['Applies to this account\'s PayPal button and Venmo. They show only to buyers whose cards go to this account; other buyers get them from your main PayPal account. Where this setting hides them, those buyers see no PayPal button at all: a checkout page loads one PayPal account, so the main one doesn\'t fill in. Cards still follow card routing.',
        '作用于这个账户的 PayPal 按钮和 Venmo。它们只对银行卡走这个账户的买家展示；其他买家看到的来自主 PayPal 账户。被这里隐藏时，这些买家完全看不到 PayPal 按钮：一个结账页只加载一个 PayPal 账户，主账户不会补上。银行卡仍按银行卡分配走。'];
      const note = RULE_NOTE[key] || ['Buyers outside these settings don\'t see ' + name + ' at checkout.', '不符合这里设置的买家，结账时看不到 ' + name + '。'];
      body += pRuleField(pL(note[0], note[1]));
    }
    body += '<div data-webhook-slot>' + pWebhookNote(key, connected, account) + '</div>';
    if (!spec.noMode) body += pModeFields(holder ? holder.mode : 'live', spec.modeHint ? { en: spec.modeHint, zh: spec.modeHintZh } : null);

    const bindWebhookCopy = (root) => {
      root.querySelectorAll('[data-copy-webhook]').forEach((button) => {
        button.onclick = () => {
          const url = pWebhookUrl(key, account);
          try { navigator.clipboard.writeText(url); } catch (e) {}
          toast(pL('Webhook URL copied', '已复制 Webhook 地址'));
        };
      });
    };
    const cancelConnection = (m, close) => {
      if (isCard && account) { pConfirmCancel(account, close); return; }
      // PayPal also takes cards: show where it is used before cancelling.
      if (key === 'paypal' && pPaypalCards()) { pConfirmCancel(pPaypalCards(), close); return; }
      pDisconnectWallet(key); close(); renderPayments(); toast('Cancelled connection successfully');
    };
    const radioFields = spec.fields.concat(spec.afterFile || []).filter((f) => f.type === 'radio');
    const revealWebhookAfterConnect = (m, close) => {
      const slot = m.querySelector('[data-webhook-slot]');
      if (slot) {
        slot.innerHTML = pWebhookNote(key, true, account);
        slot.scrollIntoView({ block: 'nearest' });
      }
      const titleEl = m.querySelector('.modal-head span');
      if (titleEl) titleEl.textContent = 'Manage ' + (account ? account.name : name);
      const okBtn = m.querySelector('[data-ok]');
      if (okBtn) okBtn.textContent = 'Save';
      const foot = m.querySelector('.modal-foot');
      if (foot && !m.querySelector('[data-disc]')) {
        foot.style.justifyContent = 'space-between';
        const disc = h('<button class="btn" style="background:var(--err);color:#fff" data-disc>Cancel connection</button>');
        foot.insertBefore(disc, foot.firstChild);
        disc.onclick = () => cancelConnection(m, close);
      }
      bindWebhookCopy(m);
    };

    let liveConnected = connected;
    const title = key === 'paypal'
      ? (connected ? 'Manage PayPal' : 'Connect PayPal developer account')
      : (isCard
        ? (account ? pL('Manage ' + account.name, '管理 ' + account.name) : (nth ? pL('Connect another ' + name + ' account', '再连一个 ' + name + ' 账户') : 'Connect ' + name))
        : (connected ? 'Manage ' : 'Connect ') + name);
    const dlg = modal({
      title, width: 520, okText: connected ? 'Save' : 'Connect',
      body,
      extraLeft: connected ? '<button class="btn" style="background:var(--err);color:#fff" data-disc>Cancel connection</button>' : '',
      onOk: (m, close) => {
        // 校验：必填字段不能为空（对齐线上 validateForm）
        let okAll = true, firstBad = null;
        let acctName = '';
        let joined = '', joinedId = '';
        if (isCard) {
          const inp = m.querySelector('[data-acct-name]');
          const err = m.querySelector('[data-perr="acctname"]');
          acctName = ((inp && inp.value) || '').trim();
          // Names are unique across every card account, the main PayPal account included.
          const dup = pCardAccts().some((x) => x.id !== (account && account.id) && x.name.toLowerCase() === acctName.toLowerCase());
          const reserved = ppExtra && acctName.toLowerCase() === 'paypal';
          const msg = !acctName ? pL('Enter an account name', '请填写账户名称')
            : reserved ? pL('"PayPal" is kept for your main PayPal account. Use another name.', '“PayPal”留给主 PayPal 账户，请换一个名称。')
            : (dup ? pL('Another account already uses this name.', '已有账户使用这个名称。') : '');
          if (msg) { okAll = false; if (err) err.textContent = msg; if (inp) inp.style.borderColor = 'var(--err)'; firstBad = inp; }
        }
        spec.fields.concat(spec.afterFile || []).forEach((f) => {
          if (f.type === 'radio') return;   // always has a value
          const inp = m.querySelector('[data-pf="' + f.k + '"]');
          const err = m.querySelector('[data-perr="' + f.k + '"]');
          const val = ((inp && inp.value) || '').trim();
          if (!f.optional && !val) { okAll = false; if (err) err.textContent = f.msg || ('Please enter ' + f.label); if (inp) inp.style.borderColor = 'var(--err)'; if (!firstBad) firstBad = inp; }
        });
        const caps = pReadCaps(m);
        if (!caps) { okAll = false; if (!firstBad) firstBad = m.querySelector('[data-cap][style*="var(--err)"]'); }
        if (ruleCheck && !ruleCheck()) { okAll = false; if (!firstBad) firstBad = m.querySelector('[data-cr-q]'); }
        if (!okAll) { if (firstBad) firstBad.focus(); return; }   // 校验不过不关闭
        // Stripe and Shop Pay have no Mode field: keep what the account already has.
        const modeEl = m.querySelector('[data-payment-mode]:checked');
        const mode = modeEl ? (modeEl.value === 'sandbox' ? 'sandbox' : 'live') : ((holder && holder.mode) || 'live');
        const qr = spec.checks ? [...m.querySelectorAll('[data-qr]:checked')].map((el) => el.dataset.qr) : null;
        const picked = {};
        radioFields.forEach((f) => { const el = m.querySelector('[data-pr="' + f.k + '"]:checked'); picked[f.store] = el ? el.value : f.options[0].v; });
        if (isCard) {
          if (!account) {
            account = Object.assign({
              id: 'acc_' + key + '_' + Date.now().toString(36), key, name: acctName, logo: inst ? inst.logo : (ppExtra ? 'paypal-logo.svg' : ''),
              mode, qrMethods: qr || [], domainFile: draft.domainFile || '',
              dailyCap: caps.dailyCap, cap: caps.cap, todayVolume: 0, monthVolume: 0,
            }, picked, spec.currencies ? { currencies: draft.currencies.slice() } : {}, ppExtra ? { countryRule: { mode: draft.rule.mode, countries: draft.rule.mode === 'all' ? [] : draft.rule.countries.slice() } } : {});
            D.payments.accounts.push(account);
            joined = pJoinDefault(account.id, mode, key);
          } else {
            account.name = acctName; account.mode = mode; account.dailyCap = caps.dailyCap; account.cap = caps.cap;
            if (qr) account.qrMethods = qr;
            if (draft.domainFile) account.domainFile = draft.domainFile;
            if (spec.currencies) account.currencies = draft.currencies.slice();
            if (ppExtra) account.countryRule = { mode: draft.rule.mode, countries: draft.rule.mode === 'all' ? [] : draft.rule.countries.slice() };
            Object.assign(account, picked);
          }
        } else {
          holder.mode = mode; holder.dailyCap = caps.dailyCap; holder.cap = caps.cap;
          if (spec.currencies) holder.currencies = draft.currencies.slice();
          holder.countryRule = draft.rule.mode === 'all' ? { mode: 'all', countries: [] } : { mode: draft.rule.mode, countries: draft.rule.countries.slice() };
          Object.assign(holder, picked);
          if (holder.todayVolume == null) holder.todayVolume = 0;
          if (holder.monthVolume == null) holder.monthVolume = 0;
        }
        if (!liveConnected) {
          if (wallet) {
            holder[wallet.flag || 'connected'] = true;
            if (key === 'klarna_direct') holder.directOn = true;
            // PayPal with card payments on is also a card account, so it joins like one.
            if (key === 'paypal' && pPaypalCards()) {
              joinedId = 'paypal_cards';
              joined = pJoinDefault(joinedId, holder.mode, key);
            }
          }
          liveConnected = true;
          renderPayments();
          pConnectedToast(joinedId || (account && account.id), joined);
          if (PAY_MANUAL_WEBHOOK[key] || PAY_CONNECTED_WEBHOOK[key]) {
            revealWebhookAfterConnect(m, close);
            return;
          }
          close();
          return;
        }
        close(); renderPayments(); toast('Edit successfully');
      },
      onExtra: (m, close) => cancelConnection(m, close),
    });
    if (wallet || ppExtra) dlg.m.classList.add('rt-modal');
    const ruleCheck = (wallet || ppExtra) ? pBindRule(dlg.m, draft) : null;
    // 输入即清除该字段错误；文件选择仅更新原型展示
    dlg.m.querySelectorAll('[data-pf], [data-acct-name]').forEach((inp) => inp.oninput = () => { const err = dlg.m.querySelector('[data-perr="' + (inp.dataset.pf || 'acctname') + '"]'); if (err) err.textContent = ''; inp.style.borderColor = ''; });
    pBindCcy(dlg.m, draft);
    dlg.m.querySelectorAll('[data-file-upload]').forEach((button) => {
      button.onclick = () => openFilePicker({
        accept: button.dataset.fileAccept || '',
        onSelected: (file) => {
          button.textContent = file.name;
          draft.domainFile = file.name;
          toast('Selected ' + file.name);
        }
      });
    });
    bindWebhookCopy(dlg.m);
  }
  // Pick which connected institution gets another account.
  function pOpenAnother() {
    const keys = [];
    pCardAccts().forEach((a) => { if (keys.indexOf(a.key) < 0) keys.push(a.key); });
    keys.sort((x, y) => pRank(x) - pRank(y));
    const body = '<div class="muted i18n-skip" style="font-size:13px;line-height:1.55;margin-bottom:12px">' + esc(pL(
      'Connect a second account at an institution you already use, for example a Stripe account for another region. It gets its own credentials and caps.',
      '在已经在用的机构再连一个账户，比如另一个地区的 Stripe 账户。新账户有自己的凭证和额度。')) + '</div>' +
      // A wordmark logo (or the text fallback) already names the institution; only a square mark needs the name beside it.
      '<div class="rt-inst">' + keys.map((k) => { const p = pInst(k) || (k === 'paypal_cards' ? { key: k, name: 'PayPal', logo: 'paypal-logo.svg' } : { key: k, name: k }); return '<button type="button" data-pick-inst="' + esc(k) + '" aria-label="' + esc(p.name) + '">' + pLogo(p, 18) + (PAY_MARK[k] && !p.logo ? '<span class="nm i18n-skip">' + esc(p.name) + '</span>' : '') + '<span class="muted i18n-skip">' + esc(pL(pInstCount(k) + ' connected', '已连 ' + pInstCount(k) + ' 个')) + '</span></button>'; }).join('') + '</div>';
    const dlg = modal({ title: pL('Connect another account', '再连一个账户'), width: 520, okText: pL('Close', '关闭'), hideCancel: true, body, onOk: (m, close) => close() });
    dlg.m.querySelectorAll('[data-pick-inst]').forEach((b) => b.onclick = () => { dlg.m.closest('.modal-backdrop').remove(); pOpenConnect(b.dataset.pickInst, null); });
  }
  function pConfirmCancel(acct, closeParent) {
    const R = pRouting();
    const isPaypal = acct.id === 'paypal_cards';
    const lastOne = pCardAccts().filter((x) => x.id !== acct.id).length <= 1;
    const lonely = lastOne ? R.overrides.slice() : R.overrides.filter((o) => o.members.length === 1 && o.members[0].accountId === acct.id);
    // Overrides that will be removed are named in their own note, so they are not listed as "move to the next account".
    const uses = [];
    if (R.default.members.some((m) => m.accountId === acct.id)) uses.push(pL('Default', '默认'));
    R.overrides.forEach((o) => { if (lonely.indexOf(o) < 0 && o.members.some((m) => m.accountId === acct.id)) uses.push(pL('Country override · ', '国家例外 · ') + pCountriesText(o.countries, 3)); });
    const qr = acct.key === 'tazapay' && pQrAccount() && pQrAccount().id === acct.id && (acct.qrMethods || []).length;
    let body = '<div class="i18n-skip" style="font-size:14px;font-weight:600;color:var(--ink)">' + esc(acct.name) + '</div>';
    // Extra PayPal accounts keep their own PayPal button and Venmo, so say who still sees them.
    const ppExtras = (D.payments.accounts || []).filter((x) => pIsExtraPaypal(x) && x.id !== acct.id);
    const exNames = ppExtras.map((x) => x.name);
    if (isPaypal) {
      body += '<div class="dnote i18n-skip">' + esc(ppExtras.length
        ? pL('The PayPal button and Venmo stop showing for buyers whose cards don\'t go to ' + exNames.join(' or ') + '. Buyers whose cards go to ' + exNames.join(' or ') + ' still see them, from that account.',
          '银行卡不走 ' + exNames.join(' 或 ') + ' 的买家将看不到 PayPal 按钮和 Venmo；银行卡走 ' + exNames.join(' 或 ') + ' 的买家仍能看到，来自那个账户。')
        : pL('PayPal Wallet and Venmo stop showing at checkout.', 'PayPal 钱包和 Venmo 将不再在结账页展示。')) + '</div>';
    }
    if (pIsExtraPaypal(acct)) {
      body += '<div class="dnote i18n-skip">' + esc(D.payments.paypal.connected
        ? pL('Its PayPal button and Venmo stop showing. Buyers whose cards went to ' + acct.name + ' get them from your main PayPal account instead.',
          '它的 PayPal 按钮和 Venmo 不再展示。银行卡原本走 ' + acct.name + ' 的买家，改为看到主 PayPal 账户的。')
        : pL('Its PayPal button and Venmo stop showing at checkout.', '它的 PayPal 按钮和 Venmo 将不再在结账页展示。')) + '</div>';
    }
    if (uses.length) body += '<div class="dnote i18n-skip">' + esc(pL('Used in card routing: ', '在银行卡分配中用于：') + uses.join(pL('; ', '；')) + pL('. Buyers there move to the next account.', '。这些买家改走下一个账户。')) + '</div>';
    if (lonely.length) {
      body += '<div class="dnote i18n-skip" style="background:#fffaeb;border-color:#fedf89;color:#93370d">' + esc(lastOne
        ? pL('Only one card account will be left, so all country overrides will be removed: ', '只会剩下一个银行卡账户，所有国家例外都会被删除：') + lonely.map((o) => pCountriesText(o.countries, 3)).join(pL('; ', '；')) + pL('.', '。')
        : pL('These overrides have no other account and will be removed: ', '这些例外没有其他账户，会被删除：') + lonely.map((o) => pCountriesText(o.countries, 3)).join(pL('; ', '；')) + pL('. Their buyers use the default.', '。这些买家改走默认。')) + '</div>';
    }
    if (qr) body += '<div class="dnote i18n-skip">' + esc(pL('Local QR payments from this account stop.', '这个账户提供的本地扫码支付会停止展示。')) + '</div>';
    body += '<div class="muted i18n-skip" style="font-size:12.5px;margin-top:10px;line-height:1.55">' + esc(pL('Renewals and upsells already on this account can\'t be charged after you cancel.', '取消后，已在这个账户上的续费和追加扣款将无法扣款。')) + '</div>';
    modal({ title: pL('Cancel this connection?', '取消这个连接？'), width: 480, danger: true, okText: pL('Cancel connection', '取消连接'), body,
      onOk: (m, close) => {
        if (isPaypal) { D.payments.paypal.connected = false; delete D.payments.paypal.countryRule; }
        D.payments.accounts = D.payments.accounts.filter((x) => x.id !== acct.id);
        if (D.payments.localQr.accountId === acct.id) D.payments.localQr.accountId = '';
        pPruneRoutes();
        close(); if (closeParent) closeParent(); renderPayments(); toast('Cancelled connection successfully');
      } });
  }

  // ---------------------------------------------------------------------------
  // Card routing editor: Default (no countries) or a country override.
  // ---------------------------------------------------------------------------
  function pOpenRoute(id) {
    const R = pRouting();
    const isDefault = id === 'default';
    const existing = isDefault ? R.default : (id ? R.overrides.find((o) => o.id === id) : null);
    const accts = pCardAccts();
    const st = { mode: pRouteMode(existing) === 'percent' ? 'percent' : 'priority', order: [], weights: {}, countries: existing && !isDefault ? existing.countries.slice() : [], q: '' };
    pRouteMembers(existing).forEach((m) => { st.order.push(m.accountId); st.weights[m.accountId] = Number(m.weight) || 0; });
    const taken = {};
    R.overrides.forEach((o) => { if (o !== existing) o.countries.forEach((c) => { taken[c] = o; }); });
    const body = (isDefault
      ? '<div class="muted i18n-skip" style="font-size:13px;line-height:1.55;margin-bottom:14px">' + esc(pL('Buyers in countries without an override use this.', '没有国家例外的买家都走这里。')) + '</div>'
      : '<div class="rt-field"><div class="fl i18n-skip">' + esc(pL('Buyer countries', '买家国家')) + ' <span style="color:var(--err)">*</span></div>' +
        '<div class="rt-cbox" data-cbox><div class="rt-chips" data-chips></div><input class="input i18n-skip" data-cq placeholder="' + esc(pL('Search countries', '搜索国家')) + '"><div class="rt-clist" data-clist></div></div>' +
        '<div class="muted i18n-skip" style="font-size:12px;margin-top:4px">' + esc(pL('A country can be in only one override.', '一个国家只能出现在一条例外里。')) + '</div>' +
        '<div class="rt-err i18n-skip" data-err-c></div></div>') +
      '<div class="rt-field"><div class="fl i18n-skip">' + esc(pL('Card accounts', '银行卡账户')) + ' <span style="color:var(--err)">*</span></div><div data-accts></div><div class="rt-err i18n-skip" data-err-a></div></div>';
    const title = isDefault ? pL('Default card routing', '默认银行卡分配') : (existing ? pL('Edit country override', '编辑国家例外') : pL('Add country override', '添加国家例外'));
    const dlg = modal({
      title, width: 640, okText: 'Save', body,
      extraLeft: existing && !isDefault ? '<button class="btn" style="background:#fff;color:var(--err);border:1px solid var(--err)" data-disc>' + esc(pL('Delete override', '删除例外')) + '</button>' : '',
      onOk: (m, close) => save(m, close),
      onExtra: (m, close) => pConfirmDeleteOverride(existing, close),
    });
    const m = dlg.m;
    m.classList.add('rt-modal');
    const renderChips = () => {
      const box = m.querySelector('[data-chips]');
      if (!box) return;
      box.innerHTML = st.countries.length
        ? st.countries.map((c) => '<span class="rt-chip i18n-skip">' + esc(pCountry(c)) + '<button type="button" data-cx="' + esc(c) + '" aria-label="Remove">×</button></span>').join('')
        : '<span class="muted i18n-skip" style="font-size:12.5px">' + esc(pL('Select countries', '选择国家')) + '</span>';
    };
    const renderList = () => {
      const box = m.querySelector('[data-clist]');
      if (!box) return;
      const q = st.q.trim().toLowerCase();
      const rows = PAY_COUNTRIES.filter((c) => !q || c[0].toLowerCase().indexOf(q) >= 0 || c[1].indexOf(q) >= 0);
      box.innerHTML = rows.length ? rows.map((c) => {
        const other = taken[c[0]];
        const on = st.countries.indexOf(c[0]) >= 0;
        return '<label class="i18n-skip' + (other ? ' dis' : '') + '"><input type="checkbox" data-cc="' + esc(c[0]) + '"' + (on ? ' checked' : '') + (other ? ' disabled' : '') + '> <span>' + esc(pL(c[0], c[1])) + '</span>' +
          (other ? '<span class="muted" style="margin-left:auto;font-size:12px">' + esc(pL('In another override', '已在其他例外中')) + '</span>' : '') + '</label>';
      }).join('') : '<div class="muted i18n-skip" style="padding:8px 10px;font-size:12.5px">' + esc(pL('No matching country', '没有匹配的国家')) + '</div>';
    };
    const renderAccts = () => {
      const box = m.querySelector('[data-accts]');
      const ordered = st.order.map(pAcct).filter(Boolean).concat(accts.filter((a) => st.order.indexOf(a.id) < 0));
      const radios = '<div class="rt-modes i18n-skip">' +
        '<label><input type="radio" name="rt-mode" value="priority"' + (st.mode === 'priority' ? ' checked' : '') + '> ' + esc(pL('One account, with backups in order', '一个账户，按顺序备用')) + '</label>' +
        '<label><input type="radio" name="rt-mode" value="percent"' + (st.mode === 'percent' ? ' checked' : '') + '> ' + esc(pL('Split by percentage', '按比例分配')) + '</label></div>' +
        '<div class="rt-hint muted i18n-skip">' + esc(st.mode === 'percent'
          ? pL('New checkouts are split between the selected accounts. Shares must add up to 100%. A buyer keeps the same account for the whole checkout. If an account can\'t take a new checkout, its share goes to the others.', '新结账按比例分给选中的账户，合计必须是 100%。同一笔结账始终用同一个账户。某个账户接不了时，它的比例分给其余账户。')
          : pL('The first account that can still take a new checkout gets it. When it reaches a cap, the next one takes over.', '新结账给第一个仍能收款的账户。它额度用满后，由下一个接上。')) + '</div>';
      const rows = ordered.map((a) => {
        const at = st.order.indexOf(a.id);
        const on = at >= 0;
        let ctl = '';
        if (on && st.mode === 'priority') {
          ctl = '<span class="rt-mv"><button type="button" data-up="' + esc(a.id) + '"' + (at === 0 ? ' disabled' : '') + ' aria-label="Move up">↑</button><button type="button" data-down="' + esc(a.id) + '"' + (at === st.order.length - 1 ? ' disabled' : '') + ' aria-label="Move down">↓</button></span>';
        } else if (on) {
          ctl = '<span class="rt-pct"><input class="input i18n-skip" data-w="' + esc(a.id) + '" type="number" min="1" max="100" step="1" value="' + esc(String(st.weights[a.id] || 0)) + '"><span>%</span></span>';
        }
        const pos = on && st.mode === 'priority' ? '<span class="rt-pos i18n-skip">' + (at === 0 ? esc(pL('First', '首选')) : esc(pL('Backup ' + at, '备用 ' + at))) + '</span>' : '';
        return '<div class="rt-mrow' + (on ? ' on' : '') + '"><label class="grow"><input type="checkbox" data-inc="' + esc(a.id) + '"' + (on ? ' checked' : '') + '> ' + pAcctChip(a, 15) + pStateTag(a) + '</label>' + pos + ctl + '</div>';
      }).join('');
      box.innerHTML = (accts.length > 1 ? radios : '') + '<div data-mlist>' + rows + '</div>';
    };
    const clearErr = (k) => { const el = m.querySelector('[data-err-' + k + ']'); if (el) el.textContent = ''; if (k === 'c') { const b = m.querySelector('[data-cbox]'); if (b) b.classList.remove('is-err'); } if (k === 'a') { const l = m.querySelector('[data-mlist]'); if (l) l.classList.remove('is-err'); } };
    renderChips(); renderList(); renderAccts();
    // Enter in the country search or a share box should not save the dialog.
    m.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-cq],[data-w]')) e.stopPropagation(); }, true);
    m.addEventListener('input', (e) => {
      if (e.target.matches('[data-cq]')) { st.q = e.target.value; renderList(); }
      if (e.target.matches('[data-w]')) { st.weights[e.target.dataset.w] = Number(e.target.value); clearErr('a'); }
    });
    m.addEventListener('change', (e) => {
      const t = e.target;
      if (t.matches('[data-cc]')) {
        const c = t.dataset.cc;
        if (t.checked) { if (st.countries.indexOf(c) < 0) st.countries.push(c); } else st.countries = st.countries.filter((x) => x !== c);
        renderChips(); clearErr('c');
      }
      if (t.matches('[data-inc]')) {
        const aid = t.dataset.inc;
        if (t.checked) { st.order.push(aid); if (!st.weights[aid]) st.weights[aid] = 0; } else st.order = st.order.filter((x) => x !== aid);
        renderAccts(); clearErr('a');
      }
      if (t.matches('input[name="rt-mode"]')) {
        st.mode = t.value;
        // Start a new split evenly; the last account takes the remainder so it adds up to 100.
        const total = st.order.reduce((s, x) => s + (Number(st.weights[x]) || 0), 0);
        if (st.mode === 'percent' && st.order.length > 1 && total !== 100) {
          const each = Math.floor(100 / st.order.length);
          st.order.forEach((x, i) => { st.weights[x] = i === st.order.length - 1 ? 100 - each * (st.order.length - 1) : each; });
        }
        renderAccts(); clearErr('a');
      }
    });
    m.addEventListener('click', (e) => {
      const t = e.target.closest('[data-cx],[data-up],[data-down]');
      if (!t) return;
      if (t.dataset.cx) { st.countries = st.countries.filter((x) => x !== t.dataset.cx); renderChips(); renderList(); return; }
      const aid = t.dataset.up || t.dataset.down;
      const at = st.order.indexOf(aid);
      const to = t.dataset.up ? at - 1 : at + 1;
      if (at < 0 || to < 0 || to >= st.order.length) return;
      st.order.splice(at, 1); st.order.splice(to, 0, aid);
      renderAccts();
    });
    function save(mm, close) {
      let bad = false;
      if (!isDefault && !st.countries.length) {
        bad = true; m.querySelector('[data-err-c]').textContent = pL('Select at least one country.', '至少选择一个国家。');
        m.querySelector('[data-cbox]').classList.add('is-err');
      }
      const percent = st.mode === 'percent' && st.order.length > 1;
      let aErr = '';
      if (!st.order.length) aErr = pL('Select at least one card account.', '至少选择一个银行卡账户。');
      else if (percent) {
        const ws = st.order.map((x) => Number(st.weights[x]));
        const total = ws.reduce((s, w) => s + (w || 0), 0);
        if (ws.some((w) => !isFinite(w) || w <= 0 || Math.round(w) !== w) || total !== 100) aErr = pL('Each account needs a whole-number share above 0, and the shares must add up to 100%.', '每个账户的比例须为大于 0 的整数，合计必须是 100%。');
      }
      if (aErr) { bad = true; m.querySelector('[data-err-a]').textContent = aErr; const l = m.querySelector('[data-mlist]'); if (l) l.classList.add('is-err'); }
      if (bad) return;
      const route = { mode: percent ? 'percent' : 'priority', members: st.order.map((x) => ({ accountId: x, weight: percent ? Number(st.weights[x]) : 100 })) };
      if (isDefault) R.default = route;
      else if (existing) { existing.countries = st.countries.slice(); existing.mode = route.mode; existing.members = route.members; }
      else R.overrides.push(Object.assign({ id: 'ov_' + Date.now().toString(36), countries: st.countries.slice() }, route));
      close(); renderPayments(); toast(pL('Card routing saved', '已保存银行卡分配'));
    }
  }
  function pConfirmDeleteOverride(o, closeParent) {
    if (!o) return;
    modal({ title: pL('Delete this country override?', '删除这条国家例外？'), width: 440, danger: true, okText: pL('Delete override', '删除例外'),
      body: '<div class="i18n-skip" style="font-size:14px;font-weight:600;color:var(--ink)">' + esc(pCountriesText(o.countries, 8)) + '</div>' +
        '<div class="muted i18n-skip" style="font-size:12.5px;margin-top:8px;line-height:1.55">' + esc(pL('Buyers in these countries will use the default card routing.', '这些国家的买家改走默认银行卡分配。')) + '</div>',
      onOk: (m, close) => {
        const R = pRouting();
        R.overrides = R.overrides.filter((x) => x !== o);
        close(); if (closeParent) closeParent(); renderPayments(); toast(pL('Override deleted', '已删除国家例外'));
      } });
  }

  const PAY_CSS =
    '.payv2{width:100%}.payv2 .pay-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:24px;align-items:start;width:100%;max-width:none}.payv2 .pay-grid>*{min-width:0}' +
    '@media(min-width:1200px){.payv2 .pay-grid{grid-template-columns:minmax(0,1fr) 340px}}' +
    '.payv2 .seg{display:inline-flex;background:#eef0f7;border-radius:9px;padding:3px;gap:2px}' +
    '.payv2 .seg button{border:none;background:transparent;height:30px;padding:0 14px;border-radius:7px;font-size:13px;font-weight:600;color:var(--ink-muted);cursor:pointer}' +
    '.payv2 .seg button.on{background:#fff;color:var(--brand);box-shadow:0 1px 2px rgb(16 24 40/8%)}' +
    '.payv2 .sec-title{font-size:14px;font-weight:600;color:var(--ink);margin:20px 0 4px}' +
    '.payv2 .sec-sub{font-size:13px;color:var(--ink-muted);margin:0 0 12px;line-height:1.5}' +
    '.payv2 .slot-head{display:flex;flex-direction:column;align-items:flex-start;gap:10px;margin-bottom:10px}' +
    '.payv2 .slot-title{font-weight:600;font-size:14px;color:var(--ink)}' +
    '.payv2 .proc-pick{display:flex;gap:8px;flex-wrap:wrap;align-items:center;row-gap:8px}' +
    '.payv2 .proc-pick .lab{font-size:12px;color:var(--ink-muted);margin-right:2px}' +
    '.payv2 .proc-pick button{height:30px;padding:0 11px;border-radius:8px;border:1px solid var(--ctl);background:#fff;font-size:13px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;color:var(--ink)}' +
    '.payv2 .proc-pick button.on{border-color:var(--brand);background:var(--brand-50);color:var(--brand);font-weight:600}' +
    '.payv2 .proc-pick img{height:15px}' +
    '.payv2 .proc-pick .add{border-style:dashed;color:var(--brand)}' +
    '.payv2 .proc-pick .add:hover{background:var(--brand-50)}' +
    '.payv2 .proc-pick .pchip{display:inline-flex;align-items:center;height:30px;border:1px solid var(--ctl);border-radius:8px;overflow:hidden}' +
    '.payv2 .proc-pick .pchip.on{border-color:var(--brand);background:var(--brand-50)}' +
    '.payv2 .proc-pick .pchip .pchip-name{height:28px;padding:0 6px 0 11px;border:none;background:transparent;display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--ink);cursor:pointer}' +
    '.payv2 .proc-pick .pchip.on .pchip-name{color:var(--brand);font-weight:600;cursor:default}' +
    '.payv2 .proc-pick .pchip .pchip-name:hover{background:rgba(0,0,0,.04)}' +
    '.payv2 .proc-pick .pchip.on .pchip-name:hover{background:transparent}' +
    '.payv2 .proc-pick .pchip .pchip-cog{height:28px;padding:0 8px;border:none;border-left:1px solid var(--hair);background:transparent;color:var(--ink-muted);cursor:pointer;font-size:12px}' +
    '.payv2 .proc-pick .pchip .pchip-cog:hover{background:rgba(0,0,0,.05);color:var(--ink)}' +
    '.payv2 .proc-pick .lock{height:30px;padding:0 11px;border-radius:8px;border:1px dashed var(--hair);background:var(--panel);font-size:13px;color:var(--ink-muted);display:inline-flex;align-items:center;gap:6px}' +
    '.payv2 .slot-row{display:flex;align-items:center;gap:12px;padding:14px 0;border-top:1px solid var(--hair)}' +
    '.payv2 .slot-panel{padding-bottom:0}' +
    '.payv2 .slot-row .ic{display:flex;gap:4px;align-items:center;flex-wrap:wrap}.payv2 .express-unavailable{white-space:nowrap;flex:none}' +
    '.payv2 .slot-row .ic img{height:20px}' +
    '.payv2 .slot-row .bd{display:flex;flex-direction:column;flex:1;min-width:0}' +
    '.payv2 .slot-row .lbl{font-weight:600;font-size:13.5px;color:var(--ink)}' +
    '.payv2 .slot-row .meta{font-size:12px;color:var(--ink-muted);margin-top:2px;line-height:1.5}' +
    '.payv2 .slot-row .right{margin-left:auto}' +
    '.payv2 .sw{width:34px;height:20px;border-radius:9999px;background:#cfd5e4;position:relative;cursor:pointer;transition:background .15s;flex:none;display:inline-block}' +
    '.payv2 .sw.on{background:var(--brand)}' +
    '.payv2 .sw i{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .15s;box-shadow:0 1px 2px rgb(0 0 0/20%)}' +
    '.payv2 .sw.on i{left:16px}' +
    '.payv2 .lnkico{color:var(--brand);cursor:pointer;text-decoration:none}.payv2 a.lnkico{color:var(--brand)}.payv2 .lnkico:hover{text-decoration:underline}' +
    '.payv2 .syncline{font-size:12px;color:var(--ink-muted);padding-top:12px;border-top:1px solid var(--hair);display:flex;gap:8px;flex-wrap:wrap;align-items:center}' +
    '.payv2 .imeth{display:flex;align-items:center;gap:13px;padding:15px 16px;margin-bottom:12px}' +
    '.payv2 .paypal-method{display:block}.payv2 .imeth-head{display:flex;align-items:center;gap:13px}' +
    // A method limited by buyer country: one quiet line under its header.
    '.payv2 .imeth-cr{display:flex;gap:8px;align-items:baseline;margin-top:10px;padding-top:10px;border-top:1px solid var(--hair);font-size:12.5px;line-height:1.5;color:var(--ink)}.payv2 .imeth-cr .k{color:var(--ink-muted);flex:none}' +
    '.payv2 .imeth .lg{height:24px;display:flex;align-items:center}.payv2 .imeth .lg img{height:24px}' +
    '.payv2 .imeth .lg:has(.shop-pay-mark){height:auto}.payv2 .shop-pay-mark{height:26px;width:auto;display:block}' +
    '.modal .ccy-box{display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-height:36px;padding:4px 8px;border:1px solid var(--ctl);border-radius:8px;background:#fff;cursor:text}' +
    '.modal .ccy-box:focus-within{border-color:var(--brand)}.modal .ccy-chips{display:contents}' +
    '.modal .ccy-chip{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 4px 0 8px;border-radius:6px;background:#f2f4f7;font-size:12.5px;color:var(--ink)}' +
    '.modal .ccy-chip button{border:0;background:none;cursor:pointer;color:var(--ink-muted);font-size:14px;line-height:1;padding:0 2px}.modal .ccy-chip button:hover{color:var(--err)}' +
    '.modal .ccy-box input{flex:1;min-width:90px;border:0;outline:0;height:26px;font-size:13px;background:transparent}' +
    '.modal .ccy-drop{position:absolute;left:0;right:0;z-index:5;margin-top:4px;max-height:220px;overflow:auto;background:#fff;border:1px solid var(--ctl);border-radius:8px;box-shadow:0 8px 24px rgba(16,24,40,.12)}' +
    '.modal .ccy-opt{display:flex;gap:10px;padding:8px 11px;font-size:13px;cursor:pointer}.modal .ccy-opt:hover{background:var(--brand-50)}.modal .ccy-opt span{color:var(--ink-muted)}.modal .ccy-none{padding:9px 11px;font-size:12.5px;color:var(--ink-muted)}' +
    '.payv2 .imeth .nm{font-weight:700;font-size:14px;color:var(--ink)}' +
    '.payv2 .imeth .sub{font-size:12.5px;color:var(--ink-muted);margin-top:2px}' +
    '.payv2 .imeth .right{margin-left:auto;display:flex;align-items:center;gap:10px;flex:none}.payv2 .imeth .right>*{white-space:nowrap;flex:none}' +
    '.payv2 .dnote,.modal .dnote{margin:10px 0 0;font-size:12.5px;color:#1e3a8a;background:#eef4ff;border:1px solid #cfe1ff;border-radius:9px;padding:9px 12px;line-height:1.6}' +
    '.payv2 .set-prim{font-size:12px;color:var(--brand);background:#fff;border:1px solid var(--ctl);border-radius:8px;padding:5px 11px;cursor:pointer}' +
    '.payv2 .set-prim:hover{border-color:var(--brand);background:var(--brand-50)}' +
    '.payv2 .pm-mono,.modal .pm-mono{font-weight:800;font-size:13px;color:var(--ink)}' +
    '.payv2 .reco{display:flex;align-items:center;gap:14px;padding:16px;border:1px solid #cfe1ff;background:linear-gradient(95deg,#eef4ff,#f7faff);border-radius:12px;margin-bottom:18px}' +
    '.payv2 .reco .star{width:38px;height:38px;border-radius:10px;background:var(--brand);color:#fff;display:grid;place-items:center;flex:none}' +
    '.payv2 .preview-col{position:sticky;top:16px}' +
    '.payv2 .phone{background:#fff;border:1px solid var(--ctl);border-radius:22px;box-shadow:var(--float-shadow);padding:14px;max-width:380px;margin:0 auto}' +
    '.payv2 .phone-notch{width:90px;height:5px;border-radius:3px;background:#e3e6ef;margin:2px auto 12px}' +
    '.payv2 .ck-h{font-size:13px;font-weight:700;color:var(--ink);margin:2px 0 10px}' +
    // Live checkout look (default Checkout theme: #121212 buttons, #e0e1e3 method borders, #f6f6f6 selected row), scaled to the phone frame.
    '.payv2 .amazon-pay-icon{width:18px;max-width:18px;object-fit:contain;display:block}' +
    '.payv2 .ckx{color:#121212;font-size:12px;line-height:1.35}' +
    '.payv2 .ckx-exh{text-align:center;color:#707070;font-size:12px;margin:2px 0 10px}' +
    '.payv2 .ckx-ex,.payv2 .ckx-ex .grp{display:flex;flex-wrap:wrap;gap:6px}.payv2 .ckx-ex .grp{flex-basis:100%}' +
    '.payv2 .ckx-ex .b{flex:1 0 calc((100% - 12px) / 3);min-width:0;height:38px;border-radius:7px;display:flex;align-items:center;justify-content:center;overflow:hidden}.payv2 .ckx-ex .b.full{flex-basis:100%}' +
    '.payv2 .ckx-ex .b img{max-width:calc(100% - 14px);object-fit:contain}' +
    '.payv2 .ckx-ex .shop{background:#5a2ff4}.payv2 .ckx-ex .pp{background:#ffc439}.payv2 .ckx-ex .venmo{background:#008cff;color:#fff;font-weight:800;font-size:14px}.payv2 .ckx-ex .venmo i{font-style:italic}' +
    '.payv2 .ckx-ex .amz{background:#ffd814}.payv2 .ckx-ex .sz{background:#8333d4}.payv2 .ckx-ex .sz img{filter:brightness(0) invert(1)}' +
    '.payv2 .ckx-ex .dark{background:#000}.payv2 .ckx-ex .link{background:#00d66f}.payv2 .ckx-ex .kl{background:#ffa8cd}' +
    '.payv2 .ckx-or{display:flex;align-items:center;gap:10px;color:#707070;font-size:11px;margin:14px 0}.payv2 .ckx-or::before,.payv2 .ckx-or::after{content:"";flex:1;height:1px;background:#e5e5e5}' +
    '.payv2 .ckx-h{font-size:15px;font-weight:600;color:#000;margin:0 0 10px}' +
    '.payv2 .ckx-list .m{border:1px solid #e0e1e3;background:#fff;position:relative}.payv2 .ckx-list .m+.m{margin-top:-1px}' +
    '.payv2 .ckx-list .m:first-child{border-radius:8px 8px 0 0}.payv2 .ckx-list .m:last-child{border-radius:0 0 8px 8px}.payv2 .ckx-list .m:only-child{border-radius:8px}' +
    '.payv2 .ckx-list .m.sel{background:#f6f6f6;z-index:1}' +
    '.payv2 .ckx-list .hd{display:flex;align-items:center;gap:9px;min-height:42px;padding:0 12px;cursor:pointer;position:relative}' +
    '.payv2 .ckx-list .m.sel>.hd::after{content:"";position:absolute;inset:-1px;border:1px solid #121927;pointer-events:none}.payv2 .ckx-list .m.sel:first-child>.hd::after{border-radius:8px 8px 0 0}' +
    '.payv2 .ckx-list .hd strong{flex:1;font-size:12.5px;font-weight:700;color:#000}' +
    '.payv2 .ckx-radio{width:15px;height:15px;border:2px solid #d0d5dd;border-radius:50%;background:#fff;flex:none;box-sizing:border-box}.payv2 .ckx-list .m.sel .ckx-radio{border-color:#121927;background:radial-gradient(circle,#fff 0 2.5px,#121927 3px)}' +
    // The card SVGs carry their own white card and grey frame, so no box around them (that drew a second border).
    '.payv2 .ckx-brands{display:flex;align-items:center;gap:4px}.payv2 .ckx-brands img{display:block;height:18px;width:auto}' +
    '.payv2 .ckx-dt{padding:4px 12px 12px}.payv2 .ckx-f label{display:block;font-size:11.5px;color:#000;margin:6px 0 4px}' +
    '.payv2 .ckx-in{height:32px;border:1px solid #d9d9d9;border-radius:8px;background:#fff;color:#707070;font-size:11.5px;display:flex;align-items:center;padding:0 10px}' +
    '.payv2 .ckx-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
    '.payv2 .ckx-bill{display:flex;align-items:center;gap:7px;margin-top:10px;font-size:11.5px;color:#000}.payv2 .ckx-chk{width:14px;height:14px;border-radius:3px;background:#121212;color:#fff;font-size:9px;display:grid;place-items:center;flex:none}' +
    '.payv2 .ckx-msg{padding:10px 12px 12px;text-align:center;font-size:11.5px;color:#000}' +
    '.payv2 .ckx-pay{margin-top:16px;height:42px;border-radius:10px;background:#121212;color:#fff;font-weight:600;font-size:14px;display:grid;place-items:center}' +
    '.payv2 .ckx-pay.pp{background:#ffc439}.payv2 .ckx-pay.amz{background:#ffd814}.payv2 .ckx-pay.wal{background:#000}' +
    '.payv2 .preview-note{font-size:11.5px;color:var(--ink-muted);text-align:center;margin-top:10px;line-height:1.5}' +
    '.payv2 .foot-note{font-size:12px;color:var(--ink-muted);margin-top:20px;line-height:1.7}' +
    // Card routing
    '.payv2 .acct-nm{font-size:12.5px;color:inherit;margin-left:4px;white-space:nowrap}' +
    '.payv2 .proc-pick .pchip .cap-tag{margin-left:7px;flex:none;font-size:11px;line-height:17px;padding:0 7px}' +
    '.payv2 .rt-row{display:flex;align-items:flex-start;gap:12px;padding:14px 0;border-top:1px solid var(--hair)}' +
    '.payv2 .rt-row .bd,.payv2 .rt-head .bd{flex:1;min-width:0}' +
    '.payv2 .rt-k{font-weight:600;font-size:13.5px;color:var(--ink)}' +
    '.payv2 .rt-v{font-size:12.5px;color:var(--ink-muted);margin-top:4px;line-height:1.55}' +
    '.payv2 .rt-flow{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px 8px;color:var(--ink)}' +
    '.payv2 .rt-acct,.rt-modal .rt-acct{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}.payv2 .rt-acct img{height:14px}' +
    // In the fallback row and the country overrides each account reads as a small chip, so logos with built-in side padding (Airwallex) still line up with the text above.
    '.payv2 .rt-row .rt-v .rt-flow .rt-acct,.payv2 .rt-ov .rt-flow .rt-acct{flex-wrap:nowrap;white-space:nowrap;height:26px;padding:0 9px;border:1px solid var(--hair);border-radius:7px;background:#fff}' +
    '.payv2 .rt-sep{color:var(--ink-muted)}' +
    '.payv2 .rt-share{font-weight:700;font-size:15px;color:var(--brand);min-width:44px}' +
    '.payv2 .rt-ico{display:inline-flex;gap:3px;align-items:center;vertical-align:middle}.payv2 .rt-ico img{height:14px}' +
    '.rt-tag{font-size:11.5px;line-height:18px;border-radius:999px;padding:0 8px;white-space:nowrap;font-weight:500}' +
    '.rt-tag.red{background:#fef3f2;color:#b42318}.rt-tag.orange{background:#fffaeb;color:#b54708}.rt-tag.gray{background:#f2f4f7;color:#475467}.rt-tag.soft{color:var(--ink-muted);padding:0}' +
    '.payv2 .rt-warn{color:#b54708}' +
    '.payv2 .rt-idle{font-size:12.5px;color:#475467;background:#f9fafb;border:1px dashed #d0d5dd;border-radius:9px;padding:8px 12px;margin:0 0 14px;line-height:1.55}' +
    '.payv2 .rt-block{border-top:1px solid var(--hair);padding:14px 0 16px}' +
    '.payv2 .rt-head{display:flex;align-items:flex-start;gap:12px}' +
    '.payv2 .rt-ov{display:flex;gap:12px;align-items:center;padding:10px 12px;border:1px solid var(--hair);border-radius:10px;margin-top:10px;background:#fcfcfd}' +
    '.payv2 .rt-ov .bd{flex:1;min-width:0}' +
    '.payv2 .rt-ov .c{font-weight:600;font-size:13px;color:var(--ink);line-height:1.45}' +
    '.payv2 .rt-ov .v{margin-top:7px;font-size:12.5px;color:var(--ink-muted);display:flex;flex-wrap:wrap;align-items:center;gap:6px}' +
    '.payv2 .rt-empty{font-size:12.5px;margin-top:10px}' +
    '.payv2 .rt-qr{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin-top:12px;font-size:12.5px;color:var(--ink)}' +
    '.payv2 .rt-qr-item{display:inline-flex;align-items:center;gap:6px}' +
    '.payv2 .rt-inline{display:inline-flex;align-items:center;gap:6px;margin-left:auto;font-size:12.5px;color:var(--ink-muted)}' +
    '.payv2 .rt-inline select,.payv2 .pv-country select{height:30px;border:1px solid var(--ctl);border-radius:8px;padding:0 8px;font-size:13px;background:#fff;color:var(--ink)}' +
    '.payv2 .pv-country{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 auto 10px;max-width:380px;font-size:12.5px;color:var(--ink-muted)}' +
    '.payv2 .pv-country select{max-width:210px}' +
    '.payv2 .why{max-width:380px;margin:12px auto 0;border:1px solid var(--hair);border-radius:12px;background:#fff;padding:12px 14px;font-size:12.5px;line-height:1.6;color:var(--ink-body)}' +
    '.payv2 .why-row{display:flex;justify-content:space-between;gap:10px}.payv2 .why-row .k{color:var(--ink-muted)}.payv2 .why p{margin:6px 0 0}' +
        '.payv2 .pv-note{max-width:380px;margin:8px auto 0;font-size:11.5px;line-height:1.5;color:var(--ink-muted);text-align:center}' +
    '.rt-modal .rt-field{margin-bottom:14px}.rt-modal .fl{font-size:13px;font-weight:600;color:var(--ink);margin-bottom:6px}' +
    '.rt-modal .rt-cbox{border:1px solid var(--ctl);border-radius:10px;padding:8px}.rt-modal .rt-cbox.is-err,.rt-modal .is-err{border-color:var(--err)}' +
    '.rt-modal .rt-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;min-height:26px;align-items:center}' +
    // Selected countries read as tags: light gray border and fill, dark text, a muted × that darkens on hover.
    '.rt-modal .rt-chip{display:inline-flex;align-items:center;gap:2px;height:26px;padding:0 3px 0 9px;border:1px solid var(--ctl);border-radius:6px;background:var(--panel);color:var(--ink);font-size:12.5px}' +
    '.rt-modal .rt-chip button{border:none;background:none;color:var(--ink-muted);cursor:pointer;padding:0 4px;font-size:15px;line-height:1;border-radius:4px}.rt-modal .rt-chip button:hover{color:var(--ink);background:var(--hair)}' +
    '.rt-modal .rt-clist{max-height:180px;overflow:auto;border-top:1px solid var(--hair);margin-top:8px;padding-top:4px}' +
    '.rt-modal .rt-clist label{display:flex;align-items:center;gap:8px;padding:6px 4px;font-size:13px;cursor:pointer}.rt-modal .rt-clist label.dis{color:var(--ink-muted);cursor:default}' +
    '.rt-modal .rt-modes{display:flex;gap:20px;flex-wrap:wrap;font-size:13px;color:var(--ink)}.rt-modal .rt-modes label{display:inline-flex;align-items:center;gap:7px;cursor:pointer}' +
    // The hint sits between the mode radios and the account list: room above and below so it reads as its own line.
    '.rt-modal .rt-hint{font-size:12px;line-height:1.6;margin:8px 0 12px}' +
    '.rt-modal [data-mlist]{border-radius:10px;display:flex;flex-direction:column;gap:8px;margin-top:8px}.rt-modal [data-mlist].is-err{outline:1px solid var(--err);outline-offset:3px}' +
    '.rt-modal .rt-mrow{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--hair);border-radius:9px;min-height:44px}' +
    '.rt-modal .rt-mrow.on{border-color:#c7d7fe;background:#f8faff}' +
    '.rt-modal .rt-mrow .grow{flex:1;min-width:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap;cursor:pointer;font-size:13px}.rt-modal .rt-mrow .grow img{height:15px}' +
    '.rt-modal .rt-pos{font-size:12px;font-weight:600;color:var(--brand);white-space:nowrap}' +
    '.rt-modal .rt-mv{display:inline-flex;gap:4px}.rt-modal .rt-mv button{width:30px;height:28px;border:1px solid var(--ctl);border-radius:7px;background:#fff;cursor:pointer;color:var(--ink)}.rt-modal .rt-mv button:disabled{opacity:.35;cursor:default}' +
    '.rt-modal .rt-pct{display:inline-flex;align-items:center;gap:4px}.rt-modal .rt-pct input{width:68px;height:30px}' +
    '.rt-modal .rt-err{color:var(--err);font-size:12px;min-height:18px;margin-top:4px}' +
    '.modal .rt-inst{display:grid;grid-template-columns:1fr 1fr;gap:8px}.modal .rt-inst button{display:flex;align-items:center;gap:8px;height:44px;padding:0 12px;border:1px solid var(--ctl);border-radius:10px;background:#fff;cursor:pointer;font-size:13px;color:var(--ink)}.modal .rt-inst button:hover{border-color:var(--brand);background:var(--brand-50)}.modal .rt-inst button{min-width:0}.modal .rt-inst button .nm{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.modal .rt-inst button .muted{margin-left:auto;font-size:12px;white-space:nowrap;flex:none}.modal .rt-inst img,.modal .rt-inst .pm-mono{height:18px;flex:none}' +
    '@media(max-width:640px){.payv2 .imeth,.payv2 .imeth-head,.payv2 .imeth>div[style*="display:flex"]{flex-wrap:wrap}.payv2 .imeth .right{margin-left:0;width:100%;flex-wrap:wrap}.payv2 .rt-inline{margin-left:0}}' +
    '@media(max-width:640px){.payv2 .rt-row,.payv2 .rt-head{flex-wrap:wrap}.payv2 .rt-head .bd{flex:1 1 100%}.modal .rt-inst{grid-template-columns:1fr}' +
    // Phones: Edit sits in the corner so the route gets the full width; a chip that still doesn't fit wraps inside itself.
    '.payv2 .rt-ov{position:relative}.payv2 .rt-ov .c{padding-right:58px}.payv2 .rt-ov>.set-prim{position:absolute;top:8px;right:10px}' +
    '.payv2 .rt-row .rt-v .rt-flow .rt-acct,.payv2 .rt-ov .rt-flow .rt-acct{height:auto;min-height:26px;padding:3px 9px;flex-wrap:wrap;white-space:normal;max-width:100%}}';

  const SHOP_PAY_MARK = '<svg class="shop-pay-mark" viewBox="0 0 1621 1024" aria-hidden="true"><path d="M1493.333333 0H128C55.466667 0 0 55.466667 0 128v768c0 72.533333 59.733333 128 128 128h1365.333333c72.533333 0 128-55.466667 128-128V128c0-72.533333-59.733333-128-128-128z" fill="#000000" opacity=".07"></path><path d="M1531.264 0C1580.8 0 1621.333333 41.898667 1621.333333 93.098667v837.802666c0 51.2-40.533333 93.098667-90.069333 93.098667H90.026667C40.533333 1024 0 982.101333 0 930.901333V93.098667C0 41.898667 40.533333 0 90.069333 0h1441.194667z" fill="#5A31F4"></path><path d="M398.933333 485.034667c-43.392-9.514667-62.72-13.226667-62.72-30.08 0-15.872 13.056-23.808 39.253334-23.808 23.04 0 39.850667 10.154667 52.266666 30.037333a3.413333 3.413333 0 0 0 4.437334 1.28l48.896-24.917333a3.413333 3.413333 0 0 0 1.706666-2.133334 3.498667 3.498667 0 0 0-0.341333-2.730666c-20.266667-35.456-57.728-54.869333-107.093333-54.869334-64.853333 0-105.130667 32.213333-105.130667 83.456 0 54.4 49.066667 68.138667 92.586667 77.653334 43.52 9.472 62.890667 13.226667 62.890666 30.08 0 16.896-14.165333 24.832-42.368 24.832-26.112 0-45.44-12.032-57.173333-35.413334a3.413333 3.413333 0 0 0-4.565333-1.493333l-48.768 24.32a3.541333 3.541333 0 0 0-1.536 4.736c19.370667 39.253333 59.050667 61.312 112.085333 61.312 67.541333 0 108.330667-31.658667 108.330667-84.48s-49.28-68.181333-92.714667-77.653333l-0.042667-0.128z m261.973334-107.221334c-27.733333 0-52.224 9.898667-69.802667 27.562667a1.706667 1.706667 0 0 1-1.92 0.426667 1.706667 1.706667 0 0 1-1.024-1.706667v-112.64a3.413333 3.413333 0 0 0-3.413333-3.456H523.52a3.413333 3.413333 0 0 0-3.413333 3.498667v349.610666a3.413333 3.413333 0 0 0 0.981333 2.474667 3.413333 3.413333 0 0 0 2.432 1.024h61.141333a3.413333 3.413333 0 0 0 3.456-3.498667v-153.344c0-29.653333 22.528-52.352 52.864-52.352 30.293333 0 52.309333 22.229333 52.309334 52.352v153.344a3.370667 3.370667 0 0 0 0.981333 2.474667 3.413333 3.413333 0 0 0 2.474667 1.024h61.141333a3.413333 3.413333 0 0 0 3.456-3.498667v-153.344c0-64.426667-41.813333-109.952-100.437333-109.952z m224.554666-10.026666c-33.194667 0-64.298667 10.24-86.613333 25.088a3.498667 3.498667 0 0 0-1.152 4.650666l26.965333 46.421334a3.413333 3.413333 0 0 0 4.693334 1.28 106.666667 106.666667 0 0 1 56.234666-15.616c53.333333 0 92.586667 38.016 92.586667 88.234666 0 42.794667-31.402667 74.453333-71.210667 74.453334-32.426667 0-54.954667-19.029333-54.954666-45.952 0-15.402667 6.485333-28.032 23.381333-36.949334a3.413333 3.413333 0 0 0 1.365333-4.821333l-25.429333-43.434667a3.413333 3.413333 0 0 0-4.181333-1.493333c-34.090667 12.757333-57.984 43.434667-57.984 84.650667 0 62.293333 49.152 108.8 117.76 108.8 80.085333 0 137.685333-56.021333 137.685333-136.32 0-86.101333-66.986667-148.992-159.146667-148.992z m338.005334 9.514666c-30.890667 0-58.581333 11.52-78.72 31.829334-1.109333 1.152-2.944 0.298667-2.944-1.237334v-24.405333a3.413333 3.413333 0 0 0-2.090667-3.242667 3.413333 3.413333 0 0 0-1.322667-0.256h-59.605333a3.413333 3.413333 0 0 0-3.413333 3.498667v349.098667a3.413333 3.413333 0 0 0 3.413333 3.456h61.141333a3.456 3.456 0 0 0 2.474667-0.981334 3.498667 3.498667 0 0 0 0.981333-2.474666v-114.474667c0-1.536 1.834667-2.304 2.944-1.28a110.933333 110.933333 0 0 0 77.141334 29.866667c71.765333 0 127.701333-58.581333 127.701333-134.698667s-56.021333-134.698667-127.701333-134.698667z m-11.562667 210.304c-40.789333 0-71.722667-32.768-71.722667-76.074666s30.848-76.074667 71.722667-76.074667c40.874667 0 71.68 32.213333 71.68 76.074667 0 43.818667-30.378667 76.074667-71.68 76.074666z" fill="#FFFFFF"></path></svg>';

  // in = integrated, out = not integrated yet, no = the provider cannot do it. null stays blank.
  function pCapabilityRows() {
    const all = (value) => [value, value, value, value];
    const line = (inst, method, caps, qr) => [inst, method].concat(caps, [qr == null ? 'no' : qr]);
    const wallet = ['in', 'no', 'no', 'in'];
    const rows = [
      line('Airwallex', 'Cards', all('in')),
      line('Airwallex', 'Apple Pay', all('in')),
      line('Airwallex', 'Google Pay', all('in')),
      line('Stripe', 'Cards', all('in')),
      line('Stripe', 'Apple Pay', all('in')),
      line('Stripe', 'Google Pay', all('in')),
      line('Stripe', 'Klarna', all('in')),
      line('Stripe', 'Afterpay / Clearpay', all('in')),
      line('Stripe', 'Link', all('in')),
      line('Stripe', 'Amazon Pay', all('in')),
      line('PayPal', 'Pay Now', all('in')),
      line('PayPal', 'Pay Later', wallet),
      line('PayPal', 'Cards', all('in')),
      line('PayPal', 'Apple Pay', all('in')),
      line('PayPal', 'Google Pay', wallet),
      line('PayPal', 'PayPal Wallet', all('in')),
      line('PayPal', 'Venmo', all('in')),
      line('Adyen', 'Cards', all('in')),
      line('Adyen', 'Apple Pay', all('in')),
      line('Adyen', 'Google Pay', all('in')),
      line('Checkout.com', 'Cards', all('in')),
      line('Checkout.com', 'Apple Pay', all('in')),
      line('Checkout.com', 'Google Pay', all('in')),
      line('NMI', 'Cards', all('in')),
      line('NMI', 'Apple Pay', wallet),
      line('NMI', 'Google Pay', wallet),
      line('Braintree', 'Cards', all('in')),
      line('Braintree', 'Apple Pay', all('in')),
      line('Braintree', 'Google Pay', all('in')),
      line('Braintree', 'Venmo', all('in')),
      line('Mollie', 'Cards', all('in')),
      line('Mollie', 'Google Pay', all('in')),
      line('Oceanpayment', 'Cards', all('in')),
      line('Oceanpayment', 'Google Pay', all('in')),
      line('Tazapay', 'Cards', wallet),
      line('Tazapay', 'PayNow', wallet, 'in'),
      line('Tazapay', 'PromptPay', wallet, 'in'),
      line('Tazapay', 'QRIS', wallet, 'in'),
      line('Tazapay', 'QR Ph', ['in', 'no', 'no', 'no'], 'in'),
      line('Tazapay', 'Pix', wallet, 'in'),
      line('Tazapay', 'UPI', wallet, 'in'),
      line('Square', 'Cards', all('in')),
      line('Square', 'Apple Pay', wallet),
      line('Square', 'Google Pay', wallet),
      line('Poynt', 'Cards', all('in')),
      line('Poynt', 'Apple Pay', wallet),
      line('Poynt', 'Google Pay', wallet),
      line('Amazon Pay', 'Amazon Pay', all('in')),
      line('Amazon Pay', 'Buy Now', wallet),
      line('Klarna', 'Klarna', all('in')),
    ];
    return rows;
  }
  function pCapCell(value) {
    if (value === 'in') return '<span style="color:#067647;font-weight:600;white-space:nowrap">Supported</span>';
    if (value === 'out') return '<span style="color:#667085;font-weight:600;white-space:nowrap">Not integrated</span>';
    if (value === 'no') return '<span style="color:#b42318;font-weight:600;white-space:nowrap">Not supported</span>';
    return '<span class="muted">—</span>';
  }
  function pOpenCapabilities() {
    const rows = pCapabilityRows();
    const groups = [];
    rows.forEach((row) => {
      const last = groups[groups.length - 1];
      if (last && last.name === row[0]) last.items.push(row);
      else groups.push({ name: row[0], items: [row] });
    });
    const head = ['Payment institution', 'Payment method', 'Payment', 'Subscription', 'Upsell / Downsell additional charge', 'Refund', 'QR payment']
      .map((label) => {
        const text = label === 'Upsell / Downsell additional charge' ? 'Upsell / Downsell<br>additional charge' : label;
        return '<th style="position:sticky;top:0;background:#f6f7fb;text-align:left;padding:8px 8px;border-bottom:1px solid var(--ctl);font-weight:600;white-space:normal;line-height:1.35;overflow-wrap:break-word">' + text + '</th>';
      })
      .join('');
    const bodyRows = groups.map((group) => group.items.map((row, index) => {
      const inst = index === 0
        ? '<td rowspan="' + group.items.length + '" class="i18n-skip" style="padding:8px 8px;border-bottom:1px solid var(--hair);font-weight:600;vertical-align:top;white-space:normal;overflow-wrap:break-word">' + esc(group.name) + '</td>'
        : '';
      const caps = [2, 3, 4, 5, 6].map((i) => '<td style="padding:8px 8px;border-bottom:1px solid var(--hair);white-space:nowrap;vertical-align:top">' + pCapCell(row[i]) + '</td>').join('');
      return '<tr>' + inst +
        '<td class="i18n-skip" style="padding:8px 8px;border-bottom:1px solid var(--hair);white-space:normal;overflow-wrap:break-word;vertical-align:top">' + esc(row[1]) + '</td>' +
        caps + '</tr>';
    }).join('')).join('');
    const body = '<div class="muted" style="font-size:13px;line-height:1.55;margin-bottom:12px">Integrated payment institutions and the methods each one can offer. Payment, subscription, additional charge, refund, and QR payment follow the capability list.</div>' +
      '<div style="max-height:calc(70vh - 96px);overflow-x:hidden;overflow-y:auto;border:1px solid var(--ctl);border-radius:10px"><table style="width:100%;table-layout:fixed;border-collapse:collapse;font-size:13px"><colgroup><col style="width:148px"><col style="width:156px"><col style="width:112px"><col style="width:112px"><col style="width:136px"><col style="width:112px"><col style="width:112px"></colgroup><thead><tr>' +
      head + '</tr></thead><tbody>' + bodyRows + '</tbody></table></div>';
    modal({ title: 'Payment capabilities', width: 960, okText: 'Close', hideCancel: true, body: body, onOk: function (m, close) { close(); } });
  }

  function renderPayments() {
    pEnsurePayData();
    const routed = pCardAccts().length > 1 || pRouting().overrides.length > 0;
    const main =
      '<div class="sec-title" style="margin-top:0">① Cards &amp; Express checkout</div>' +
      (routed
        ? '<div class="sec-sub">' + T('One account renders card fields for each buyer. Express wallets follow that account. Set which account by default, its backups, and overrides by country.', '每位买家只由一个账户显示银行卡输入框，快捷支付跟随这个账户。在这里设置默认账户、备用账户和按国家的例外。') + '</div>'
        : '<div class="sec-sub">Only one processor at a time renders card fields. Express wallets follow the active processor.</div>') +
      pSlot() +
      '<div class="sec-title">② Independent payment methods</div>' +
      '<div class="sec-sub">Self-settling — can run alongside the card processor, each on its own rails.</div>' +
      pIndep();
    const preview = pPreviewCol();
    paint(
      '<style>' + PAY_CSS + '</style>' +
      '<div class="payv2">' +
        '<div style="margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:12px"><div class="page-title" style="font-size:20px">Payments</div><button class="btn btn-default" type="button" data-pay-caps>Payment capabilities</button></div>' +
        '<div class="pay-grid"><div>' + main + '</div>' + preview + '</div>' +
      '</div>',
      false
    );
    root.querySelectorAll('[data-setproc]').forEach((el) => el.onclick = () => pConfirmSwitch(el.dataset.setproc));
    root.querySelectorAll('[data-cfg]').forEach((el) => el.onclick = () => pOpenConnect(el.dataset.cfg, null));
    root.querySelectorAll('[data-cfg-acct]').forEach((el) => el.onclick = () => { const a = pAcct(el.dataset.cfgAcct); if (a) pOpenConnect(a.key, a.id); });
    root.querySelectorAll('[data-another-acct]').forEach((el) => el.onclick = () => pOpenAnother());
    root.querySelectorAll('[data-rt-edit]').forEach((el) => el.onclick = () => pOpenRoute(el.dataset.rtEdit));
    root.querySelectorAll('[data-rt-add]').forEach((el) => el.onclick = () => pOpenRoute(null));
    root.querySelectorAll('[data-pay-caps]').forEach((el) => el.onclick = () => pOpenCapabilities());
    pBindPreview();
  }
  // Changing the buyer country repaints only the preview column.
  function pBindPreview() {
    const repaint = () => {
      const col = root.querySelector('.preview-col');
      if (!col) return;
      const next = h(pPreviewCol());
      col.replaceWith(next);
      if (window.I18N && window.I18N.apply) window.I18N.apply(next);
      pBindPreview();
    };
    const sel = root.querySelector('[data-pv-country]');
    if (sel) sel.onchange = () => { pRouting().previewCountry = sel.value; pPvSel = ''; repaint(); };
    // Clicking a payment method in the preview selects it, as a buyer would.
    root.querySelectorAll('[data-pv-pick]').forEach((el) => el.onclick = () => { pPvSel = el.dataset.pvPick; repaint(); });
    root.querySelectorAll('[data-qr-acct]').forEach((el) => el.onchange = () => { D.payments.localQr.accountId = el.value; renderPayments(); });
  }

  // (旧 openProviderModal 已移除——连接/管理改由 pOpenConnect 承接，见上)

  // NOTE: Tracking pixels (Meta / GA4 / TikTok / Google Ads / Custom) moved out
  //   of Settings — Pixel + CAPI now lives in each platform's Channel workspace:
  //   #/facebook (Meta) and #/google (GA4 + Google Ads). Aligns with BestShopio
  //   Channel architecture.

  // ===========================================================================
  // CURRENCIES — settlement currencies for checkout amounts BestCheckout owns.
  //   Store currency is read-only. Other currencies can be switched on or off
  //   and edited for rate, rounding, and decimal places.
  // ===========================================================================
  function currencyRateText(r) {
    const base = D.currency.defaultCode;
    const value = r.exchange_rate_type === 1 ? r.exchange_rate : r.exchange_rate_auto_value;
    return '1 ' + base + ' = ' + value + ' ' + r.code;
  }

  function currencyRoundText(r) {
    if (r.locked) return '<span class="muted">—</span>';
    if (r.exchange_rate_round_type === 1) return 'Round up to <span class="i18n-skip">' + esc(r.exchange_rate_round) + '</span>';
    if (Number(r.exchange_rate_decimal) === 0) return '0 decimal places';
    if (Number(r.exchange_rate_decimal) === 1) return '1 decimal place';
    return '2 decimal places';
  }

  const ccyPager = { page: 1, size: 20, kwType: 'name', kw: '', kwApplied: '', kwTypeApplied: 'name', status: '', rate: '' };
  const CCY_KW_FIELDS = [
    { value: 'name', label: 'Name or code' },
    { value: 'symbol', label: 'Symbol' },
  ];
  // Shopify names these market regions first (local-currencies help), and uses
  // Japan as the single-country market example. Store default stays ahead of them.
  const CCY_MAIN = ['GBP', 'EUR', 'CAD', 'AUD', 'NZD', 'JPY'];

  function currencyFieldMatch(r, type, q) {
    const needle = String(q || '').trim().toLowerCase();
    if (!needle) return true;
    if (type === 'symbol') return String(r.symbol || '').toLowerCase().indexOf(needle) >= 0;
    const zh = (window.I18N && window.I18N.t) ? window.I18N.t(r.name) : r.name;
    return r.code.toLowerCase().indexOf(needle) >= 0
      || r.name.toLowerCase().indexOf(needle) >= 0
      || String(zh || '').toLowerCase().indexOf(needle) >= 0;
  }

  function currencyVisible(r) {
    if (!currencyFieldMatch(r, ccyPager.kwTypeApplied, ccyPager.kwApplied)) return false;
    if (ccyPager.status === 'on' && r.currency_status !== 1) return false;
    if (ccyPager.status === 'off' && r.currency_status === 1) return false;
    if (ccyPager.rate === 'auto' && (r.locked || r.exchange_rate_type !== 0)) return false;
    if (ccyPager.rate === 'manual' && (r.locked || r.exchange_rate_type !== 1)) return false;
    return true;
  }

  function renderCurrency() {
    const c = D.currency;
    const ccyRank = (r) => {
      if (r.locked) return -1;
      const i = CCY_MAIN.indexOf(r.code);
      return i === -1 ? CCY_MAIN.length : i;
    };
    const ordered = c.list.filter(currencyVisible).sort((a, b) => {
      const ra = ccyRank(a);
      const rb = ccyRank(b);
      if (ra !== rb) return ra - rb;
      return a.code < b.code ? -1 : a.code > b.code ? 1 : 0;
    });
    const total = ordered.length;
    const pages = Math.max(1, Math.ceil(total / ccyPager.size));
    if (ccyPager.page > pages) ccyPager.page = pages;
    const pageRows = ordered.slice((ccyPager.page - 1) * ccyPager.size, ccyPager.page * ccyPager.size);
    const rows = pageRows.map((r) => {
      const status = r.locked
        ? '<span class="set-switch on" aria-disabled="true" style="opacity:.55;cursor:default"><span class="set-knob"></span></span>'
        : toggle(r.currency_status === 1, r.code + ' status').replace('data-toggle=', 'data-ccy-toggle="' + esc(r.id) + '" data-toggle=');
      const rate = r.locked
        ? '<span class="muted">—</span>'
        : '<div>' + (r.exchange_rate_type === 1 ? 'Manual' : 'Automatic') + '</div><div class="muted i18n-skip" style="font-size:12px;margin-top:2px">' + esc(currencyRateText(r)) + '</div>';
      const name = '<div class="subtle" style="font-weight:500">' + esc(r.name) + '</div>' +
        '<div class="muted i18n-skip" style="font-size:12px;margin-top:2px">' + esc(r.code) + (r.locked ? '' : '') + '</div>' +
        (r.locked ? '<div class="muted" style="font-size:12px;margin-top:2px">Store default</div>' : '');
      return '<tr>' +
        '<td>' + name + '</td>' +
        '<td class="i18n-skip">' + esc(r.symbol) + '</td>' +
        '<td>' + status + '</td>' +
        '<td>' + rate + '</td>' +
        '<td>' + currencyRoundText(r) + '</td>' +
        '<td style="text-align:right"><button class="lnk" type="button" data-edit-ccy="' + esc(r.id) + '">Edit</button></td>' +
      '</tr>';
    }).join('');

    const pagerItem = (label, page, opts) => {
      opts = opts || {};
      return '<span class="pg-item' + (opts.active ? ' active' : '') + (opts.disabled ? ' disabled' : '') + '"' +
        (opts.disabled ? '' : ' data-ccy-page="' + page + '"') + '>' + label + '</span>';
    };
    let pagerNums = '';
    for (let p = 1; p <= pages; p++) pagerNums += pagerItem(String(p), p, { active: p === ccyPager.page });
    const pager = '<div class="pg">' + pagerItem('‹', ccyPager.page - 1, { disabled: ccyPager.page <= 1 }) + pagerNums +
      pagerItem('›', ccyPager.page + 1, { disabled: ccyPager.page >= pages }) +
      '<select class="pg-size" id="ccy-pgsize">' + [20, 50, 100].map((s) => '<option value="' + s + '"' + (s === ccyPager.size ? ' selected' : '') + '>' + s + ' / page</option>').join('') + '</select></div>';
    const ccyOpt = (value, label, current) => '<option value="' + value + '"' + (current === value ? ' selected' : '') + '>' + label + '</option>';
    const kwOpts = CCY_KW_FIELDS.map((o) => '<option value="' + o.value + '"' + (o.value === ccyPager.kwType ? ' selected' : '') + '>' + o.label + '</option>').join('');
    const kwLabel = (CCY_KW_FIELDS.find((o) => o.value === ccyPager.kwTypeApplied) || CCY_KW_FIELDS[0]).label;
    const kwTags = ccyPager.kwApplied
      ? '<div class="flex gap-2 mt-3" id="filter-tags"><span class="field-pill" data-ccy-clear-kw><span>' + kwLabel + '</span>: <span class="i18n-skip">' + esc(ccyPager.kwApplied) + '</span> <span class="x"></span></span></div>'
      : '';
    const table =
      '<div class="panel ccy-card"><div class="card-pad"><div class="filter-bar">' +
        '<div class="flex items-center" style="min-width:428px">' +
          '<select class="filter-select" id="ccy-kw-type" style="width:160px;border-top-right-radius:0;border-bottom-right-radius:0">' + kwOpts + '</select>' +
          '<div style="position:relative;flex:1">' +
            '<input class="filter-input" id="ccy-kw" placeholder="Search" value="' + esc(ccyPager.kw) + '" style="width:100%;padding-left:12px;padding-right:52px;border-top-left-radius:0;border-bottom-left-radius:0;margin-left:-1px" />' +
            '<span class="kw-clear" data-ccy-kw-clear title="Clear">&times;</span>' +
            '<span class="filter-ico">' + svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', 14) + '</span></div></div>' +
        '<select class="filter-select" id="ccy-status" data-ui-fit data-ui-match-width aria-label="Status">' +
          ccyOpt('', 'All status', ccyPager.status) + ccyOpt('on', 'Turned on', ccyPager.status) + ccyOpt('off', 'Turned off', ccyPager.status) + '</select>' +
        '<select class="filter-select" id="ccy-rate" data-ui-fit data-ui-match-width aria-label="Exchange rate">' +
          ccyOpt('', 'All rates', ccyPager.rate) + ccyOpt('auto', 'Automatic', ccyPager.rate) + ccyOpt('manual', 'Manual', ccyPager.rate) + '</select>' +
      '</div>' + kwTags + '</div>' +
        '<div class="ccy-scroll"><table class="tbl">' +
        '<thead><tr><th>Currency</th><th>Symbol</th><th>Status</th><th>Exchange rate</th><th>Price rounding</th><th style="text-align:right">Edit</th></tr></thead>' +
        '<tbody>' + (rows || '<tr><td colspan="6" style="text-align:center;padding:40px" class="muted">No matching currencies</td></tr>') + '</tbody></table></div>' +
        '<div class="flex items-center justify-between card-pad"><span class="muted" style="font-size:13px">Total ' + total + ' records</span>' + pager + '</div></div>';

    paint(
      '<div class="ccy-head mb-4"><div class="ccy-head-main"><div class="page-title" style="font-size:20px">Currencies</div>' +
        '<div class="muted" style="font-size:13px;margin-top:2px"><span>Default currency</span>: <span class="i18n-skip">' + esc(c.defaultCode + ' ' + c.defaultSymbol) + '</span></div></div>' +
        '<div class="ccy-note"><span class="ccy-note-mark i18n-skip" aria-hidden="true">✓</span><div class="ccy-note-body">' +
          '<div class="ccy-note-rule">If the currency the customer selects equals the store default currency, no exchange rate conversion is needed.</div>' +
          '<div class="ccy-note-rule"><div>If the currency the customer selects is not the store default currency:</div>' +
            '<div class="ccy-note-sub">(1) If BestCheckout has not enabled the currency the customer selects, the customer enters Shopify Checkout.</div>' +
            '<div class="ccy-note-sub">(2) If BestCheckout has enabled the currency the customer selects, amounts are calculated with the configured exchange rate.</div>' +
          '</div></div></div></div>' +
      table,
      false
    );

    root.querySelectorAll('[data-ccy-toggle]').forEach((el) => {
      el.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const row = c.list.find((x) => x.id === el.getAttribute('data-ccy-toggle'));
        if (!row || row.locked) return;
        row.currency_status = row.currency_status === 1 ? 0 : 1;
        renderCurrency();
      };
    });
    root.querySelectorAll('[data-edit-ccy]').forEach((b2) => b2.onclick = (e) => {
      e.stopPropagation();
      openCurrencyEdit(b2.getAttribute('data-edit-ccy'));
    });
    root.querySelectorAll('[data-ccy-page]').forEach((el) => el.onclick = () => {
      ccyPager.page = Number(el.getAttribute('data-ccy-page'));
      renderCurrency();
      if (root && root.parentElement) root.parentElement.scrollTop = 0;
    });
    const pgSize = root.querySelector('#ccy-pgsize');
    if (pgSize) pgSize.onchange = () => {
      ccyPager.size = Number(pgSize.value) || 20;
      ccyPager.page = 1;
      renderCurrency();
    };
    const kwType = root.querySelector('#ccy-kw-type');
    const kwInput = root.querySelector('#ccy-kw');
    if (kwType) kwType.onchange = () => { ccyPager.kwType = kwType.value; };
    if (kwInput) {
      let composing = false;
      kwInput.addEventListener('compositionstart', () => { composing = true; });
      kwInput.addEventListener('compositionend', () => { composing = false; ccyPager.kw = kwInput.value; });
      kwInput.oninput = () => { if (!composing) ccyPager.kw = kwInput.value; };
      const commitKw = () => {
        if (composing) return;
        const next = (kwInput.value || '').trim();
        ccyPager.kw = kwInput.value;
        if (next === ccyPager.kwApplied && ccyPager.kwType === ccyPager.kwTypeApplied) return;
        ccyPager.kwApplied = next;
        ccyPager.kwTypeApplied = ccyPager.kwType;
        ccyPager.page = 1;
        renderCurrency();
      };
      kwInput.onkeydown = (e) => { if (e.key === 'Enter' && !composing) { e.preventDefault(); commitKw(); } };
      kwInput.onblur = commitKw;
    }
    const kwClear = root.querySelector('[data-ccy-kw-clear]');
    if (kwClear) {
      kwClear.onmousedown = (e) => { e.preventDefault(); };
      kwClear.onclick = () => { ccyPager.kw = ''; ccyPager.kwApplied = ''; ccyPager.page = 1; renderCurrency(); };
    }
    const kwTag = root.querySelector('[data-ccy-clear-kw]');
    if (kwTag) kwTag.onclick = () => { ccyPager.kw = ''; ccyPager.kwApplied = ''; ccyPager.page = 1; renderCurrency(); };
    const statusSel = root.querySelector('#ccy-status');
    if (statusSel) statusSel.onchange = () => {
      ccyPager.status = statusSel.value;
      ccyPager.page = 1;
      renderCurrency();
    };
    const rateSel = root.querySelector('#ccy-rate');
    if (rateSel) rateSel.onchange = () => {
      ccyPager.rate = rateSel.value;
      ccyPager.page = 1;
      renderCurrency();
    };
  }

  function roundingDecimalPlaces(raw) {
    let text = String(raw == null ? '' : raw).trim();
    if (text.charAt(0) === '+') text = text.slice(1);
    if (!/^\d+(\.\d+)?$/.test(text)) {
      const n = Number(text);
      if (!(n > 0) || !Number.isFinite(n)) return null;
      text = String(n);
    }
    const dot = text.indexOf('.');
    if (dot < 0) return 0;
    return text.slice(dot + 1).replace(/0+$/, '').length;
  }

  function openCurrencyEdit(id) {
    const r = D.currency.list.find((x) => x.id === id);
    if (!r) return;
    if (r.locked) {
      const ref = modal({
        title: r.name,
        width: 560,
        okText: 'Close',
        hideCancel: true,
        body: block('<div class="ccy-meta"><div><div class="ccy-meta-k">Currency code</div><div class="ccy-meta-v i18n-skip">' + esc(r.code) + '</div></div>' +
          '<div><div class="ccy-meta-k">Currency symbol</div><div class="ccy-meta-v i18n-skip">' + esc(r.symbol) + '</div></div></div>') +
          '<p class="muted" style="font-size:13px;line-height:1.6;margin:14px 0 0">This currency is the store default. Its rate and rounding cannot be changed. Checkout amounts in this currency are not converted.</p>',
        onOk: (_m, close) => close(),
      });
      if (window.I18N && window.I18N.apply) window.I18N.apply(ref.m);
      return;
    }
    const auto = r.exchange_rate_type === 0;
    const round = r.exchange_rate_round_type === 1;
    const radio = (on, attrs, label, sub) =>
      '<label class="set-radio2' + (on ? ' on' : '') + '" ' + attrs + '><span class="proc-radio">' + (on ? '<span class="proc-dot"></span>' : '') + '</span>' +
      '<span><span class="subtle" style="font-weight:500">' + label + '</span>' + (sub ? '<div class="muted" style="font-size:12px;margin-top:2px">' + sub + '</div>' : '') + '</span></label>';
    const roundValue = r.exchange_rate_round_type === 1 ? r.exchange_rate_round : '';
    const body =
      block('<div class="ccy-meta"><div><div class="ccy-meta-k">Currency code</div><div class="ccy-meta-v i18n-skip">' + esc(r.code) + '</div></div>' +
            '<div><div class="ccy-meta-k">Currency symbol</div><div class="ccy-meta-v i18n-skip">' + esc(r.symbol) + '</div></div></div>') +
      '<div class="ccy-sec">' +
        '<div class="card-title ccy-sec-title">Exchange rate</div>' +
        '<div class="flex flex-col gap-2" data-rate-group>' +
          radio(auto, 'data-rate="auto"', 'Using automatic exchange rates', '1 <span class="i18n-skip">' + esc(D.currency.defaultCode) + '</span> = <span class="i18n-skip">' + esc(r.exchange_rate_auto_value) + ' ' + esc(r.code) + '</span>') +
          '<label class="set-radio2' + (auto ? '' : ' on') + '" data-rate="manual"><span class="proc-radio">' + (auto ? '' : '<span class="proc-dot"></span>') + '</span>' +
            '<span class="ccy-rate-copy"><span class="subtle" style="font-weight:500">Use manual exchange rates</span>' +
            '<span class="muted" style="display:block;font-size:12px;margin-top:2px">Customized exchange rates, no conversion fees.</span></span>' +
            '<span class="ccy-rate-line" data-manual-wrap style="' + (auto ? 'opacity:.45' : '') + '"><span class="muted i18n-skip">1 ' + esc(D.currency.defaultCode) + ' =</span>' +
            '<span class="set-addon"><input class="input" data-manual-rate type="number" value="' + esc(r.exchange_rate) + '" step="0.01" min="0"' + (auto ? ' disabled' : '') + ' /><span class="set-addon-suffix i18n-skip">' + esc(r.code) + '</span></span></span></label>' +
        '</div>' +
      '</div>' +
      '<div class="ccy-sec">' +
        '<div class="card-title ccy-sec-title">Price rounding</div>' +
        '<div class="flex flex-col gap-2">' +
          '<label class="set-radio ccy-line' + (round ? ' on' : '') + '" data-round="up"><span class="proc-radio">' + (round ? '<span class="proc-dot"></span>' : '') + '</span><span>Round up to</span>' +
            '<input class="input ccy-num i18n-skip" data-round-to type="number" value="' + esc(roundValue) + '" placeholder="0.95" step="0.01" min="0"' + (round ? '' : ' disabled') + ' /></label>' +
          '<label class="set-radio ccy-line' + (round ? '' : ' on') + '" data-round="off"><span class="proc-radio">' + (round ? '' : '<span class="proc-dot"></span>') + '</span>Do not round prices</label>' +
        '</div>' +
      '</div>' +
      '<div class="ccy-sec">' +
        '<div class="card-title ccy-sec-title">Price decimal</div>' +
        '<div class="ccy-decimals">' + [0, 1, 2].map((d) => '<label class="set-radio' + (Number(r.exchange_rate_decimal) === d ? ' on' : '') + '" data-decimal="' + d + '"><span class="proc-radio">' + (Number(r.exchange_rate_decimal) === d ? '<span class="proc-dot"></span>' : '') + '</span><span class="i18n-skip">' + d + '</span></label>').join('') + '</div>' +
      '</div>';
    const ref = modal({
      title: r.name, width: 520, okText: 'Update', body,
      onOk: (m, close) => {
        const manual = m.querySelector('[data-rate="manual"]').classList.contains('on');
        const roundOn = m.querySelector('[data-round="up"]').classList.contains('on');
        const rate = m.querySelector('[data-manual-rate]').value.trim();
        const roundTo = m.querySelector('[data-round-to]').value.trim();
        const decimalEl = m.querySelector('[data-decimal].on');
        if (manual && !(Number(rate) > 0)) { toast('Enter an exchange rate.'); return; }
        if (roundOn && !(Number(roundTo) > 0)) { toast('Enter a rounding amount.'); return; }
        if (roundOn) {
          const places = roundingDecimalPlaces(roundTo);
          const priceDecimal = decimalEl ? Number(decimalEl.getAttribute('data-decimal')) : 0;
          if (places == null || places > priceDecimal) {
            toast("The rounding amount can't have more decimal places than Price decimal.");
            return;
          }
        }
        r.exchange_rate_type = manual ? 1 : 0;
        if (manual) r.exchange_rate = rate;
        r.exchange_rate_round_type = roundOn ? 1 : 0;
        if (roundOn) r.exchange_rate_round = roundTo;
        if (decimalEl) r.exchange_rate_decimal = Number(decimalEl.getAttribute('data-decimal'));
        close();
        toast('Updated successfully');
        renderCurrency();
      },
    });
    const manualInput = ref.m.querySelector('[data-manual-rate]');
    const manualWrap = ref.m.querySelector('[data-manual-wrap]');
    const roundInput = ref.m.querySelector('[data-round-to]');
    const selectRadio = (el) => {
      const grp = el.parentElement;
      grp.querySelectorAll('.set-radio, .set-radio2').forEach((s) => {
        s.classList.remove('on');
        const d = s.querySelector('.proc-radio');
        if (d) d.innerHTML = '';
      });
      el.classList.add('on');
      const dot = el.querySelector('.proc-radio');
      if (dot) dot.innerHTML = '<span class="proc-dot"></span>';
    };
    ref.m.querySelectorAll('[data-rate]').forEach((el) => {
      el.onclick = () => {
        selectRadio(el);
        const manualOn = el.getAttribute('data-rate') === 'manual';
        manualInput.disabled = !manualOn;
        manualWrap.style.opacity = manualOn ? '' : '.5';
      };
    });
    ref.m.querySelectorAll('[data-round]').forEach((el) => {
      el.onclick = () => {
        selectRadio(el);
        roundInput.disabled = el.getAttribute('data-round') !== 'up';
      };
    });
    if (window.I18N && window.I18N.apply) window.I18N.apply(ref.m);
  }

  // ===========================================================================
  // TAB 4 — METAFIELDS  ("Metafields", centered w-860)
  //   list.tsx (resource picker) -> detail.tsx (Name / Data Type / Used in) ->
  //   form.tsx (add/edit, custom. prefix). No system pill / nskey in the table.
  //   sub-state: mfResource = null (picker) | 'products' | 'variants'
  // ===========================================================================
  let mfResource = null;
  let mfAdding = false; // true = showing the inline "Add field definition" view (not a modal — mirrors form.tsx)

  function renderMetafields() {
    const m = D.metafields;
    if (!mfResource) {
      const rows = m.resources.map((r) => {
        const count = (m.definitions[r.key] || []).length;
        const ico = r.badge
          ? '<span class="mf-res-ico">' + esc(r.badge) + '</span>'
          : '<span class="mf-res-ico">' + I.tagSm + '</span>';
        return '<button class="mf-res" data-res="' + r.key + '">' + ico +
          '<span style="flex:1;text-align:left"><span class="text-sm" style="font-weight:600;color:var(--ink);display:block">' + esc(r.title) + '</span>' +
          '<span class="muted" style="font-size:12.5px">' + count + ' definitions</span></span>' +
          '<span class="muted">' + I.chevR + '</span></button>';
      }).join('');
      paint(
        pageHead('Metafields', 'Add a custom piece of data to a specific part of your store') +
        '<div class="panel card-pad">' + sectionTitle('Metafield', 'Select a module to manage extended fields') +
          '<div class="mt-4 flex flex-col gap-2">' + rows + '</div>' +
        '</div>',
        true
      );
      root.querySelectorAll('[data-res]').forEach((b2) => b2.onclick = () => { mfResource = b2.getAttribute('data-res'); renderMetafields(); });
      return;
    }

    const r = m.resources.find((x) => x.key === mfResource);
    const defs = m.definitions[mfResource] || [];
    if (mfAdding) { paintAddDefinition(r); return; }
    const suffix = mfResource === 'variants' ? 'variants' : 'products';
    const title = mfResource === 'variants' ? 'Product variant metafields' : 'Product metafields';
    const rows = defs.map((d) =>
      '<tr>' +
        '<td><div class="flex items-center gap-3"><span class="muted mf-grip">' + I.grip + '</span><span class="subtle" style="font-weight:500">' + esc(d.name) + '</span></div></td>' +
        '<td><div class="flex items-center gap-2"><span class="mf-type-ico">' + I.tagSm + '</span><span>' + esc(d.typeLabel) + '</span></div></td>' +
        '<td class="muted">' + d.usedIn + ' ' + suffix + '</td>' +
      '</tr>').join('');

    paint(
      '<div class="flex items-center justify-between mb-4">' +
        '<div class="flex items-center gap-3">' +
          '<button class="back-btn" data-act="mf-back" title="Back">' + I.chevL + '</button>' +
          '<div class="page-title" style="font-size:18px">' + esc(title) + '</div>' +
        '</div>' +
        (defs.length ? '<button class="btn btn-primary" data-act="mf-add">Add fields</button>' : '') +
      '</div>' +
      (defs.length
        ? '<div class="panel"><div style="overflow-x:auto"><table class="tbl" style="min-width:560px">' +
            '<thead><tr><th>Name</th><th>Data Type</th><th>Used in</th></tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table></div>' +
            '<div class="flex items-center justify-between card-pad"><span class="muted" style="font-size:13px">Total ' + defs.length + ' records</span></div>' +
          '</div>'
        : // blank state (blank.tsx)
          '<div class="panel" style="min-height:360px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:48px">' +
            '<div class="mf-blank-ico">' + I.tagSm + '</div>' +
            '<div class="card-title" style="font-size:18px;margin-top:16px">' + (mfResource === 'variants' ? 'Add metafield for product variant' : 'Add metafield for product category') + '</div>' +
            '<div class="muted" style="font-size:13px;margin-top:6px;margin-bottom:18px">' + (mfResource === 'variants' ? 'Used to add extention fields and data for product variant' : 'Used to add extention fields and data for product category') + '</div>' +
            '<button class="btn btn-primary" data-act="mf-add">Add fields</button>' +
          '</div>'),
      true
    );
    const back = root.querySelector('[data-act="mf-back"]'); if (back) back.onclick = () => { mfResource = null; renderMetafields(); };
    root.querySelectorAll('[data-act="mf-add"]').forEach((b2) => b2.onclick = () => { mfAdding = true; renderMetafields(); });
  }

  // Add field definition — an inline VIEW with a back arrow (mirrors form.tsx), NOT a modal.
  function paintAddDefinition(resource) {
    const m = D.metafields;
    const typeOpts = m.typeOptions.map((g) =>
      '<optgroup label="' + esc(g.group) + '">' + g.types.map((t) => '<option value="' + t.type + '">' + esc(t.label) + '</option>').join('') + '</optgroup>').join('');
    const title = resource.key === 'variants' ? 'Add variant metafield definition' : 'Add product metafield definition';
    paint(
      '<div class="flex items-center gap-3 mb-4">' +
        '<button class="back-btn" data-act="def-back" title="Back">' + I.chevL + '</button>' +
        '<div class="page-title" style="font-size:18px">' + esc(title) + '</div>' +
      '</div>' +
      '<div class="panel card-pad">' +
        field('Name', '', 'Name') +
        field('Namespace and key', '', 'namespace.key', { addonBefore: 'custom.' }) +
        '<div style="margin-bottom:12px"><div class="ctrl-label" style="text-transform:none;margin-bottom:6px">Type <span style="color:var(--err)">*</span></div>' +
          '<select class="input"><option value="" disabled selected>Select type</option>' + typeOpts + '</select></div>' +
        '<div><div class="ctrl-label" style="text-transform:none;margin-bottom:6px">Description (Optional)</div>' +
          '<textarea class="input" rows="3" placeholder="Please Enter" style="height:auto;padding:8px 12px;resize:vertical"></textarea></div>' +
      '</div>' +
      '<div class="flex justify-end gap-2 mt-4">' +
        '<button class="btn btn-default" data-act="def-cancel">Cancel</button>' +
        '<button class="btn btn-primary" data-act="def-add">Add</button>' +
      '</div>',
      true
    );
    const goBack = () => { mfAdding = false; renderMetafields(); };
    const back = root.querySelector('[data-act="def-back"]'); if (back) back.onclick = goBack;
    const cancel = root.querySelector('[data-act="def-cancel"]'); if (cancel) cancel.onclick = goBack;
    const add = root.querySelector('[data-act="def-add"]'); if (add) add.onclick = () => { mfAdding = false; toast(resource.key + ' metafield definition created successfully'); renderMetafields(); };
  }

  // ===========================================================================
  // TAB 6 — SHIPPABLE LOCATIONS  ("Ship locations", full width)
  //   index.vue + list.tsx + table.tsx: filter bar + expandable table
  //   (Country/Region / Located in / Status (Visible|Hidden) / Sort / Action).
  //   LocationFormModal: Country/Region + Located in + Status radio + Sort.
  // ===========================================================================
  function flattenLocations(nodes, depth, acc, openSet) {
    nodes.forEach((n) => {
      acc.push({ node: n, depth: depth });
      if (n.children && n.children.length && openSet.has(n.id)) {
        flattenLocations(n.children, depth + 1, acc, openSet);
      }
    });
    return acc;
  }
  let locOpen = new Set([1]); // expanded row ids (North America open by default)

  function renderLocations() {
    const tree = D.locations.tree;
    let total = 0;
    tree.forEach((n) => { total++; });

    const rowsHtml = () => {
      const flat = flattenLocations(tree, 0, [], locOpen);
      return flat.map(({ node: n, depth }) => {
        const indent = depth * 16;
        const hasKids = n.snum && n.snum > 0;
        const caret = hasKids
          ? '<button class="loc-caret' + (locOpen.has(n.id) ? ' open' : '') + '" data-loc-toggle="' + n.id + '">' + I.chevR + '</button>'
          : '<span style="width:16px;display:inline-block"></span>';
        const flag = depth === 0 && n.code ? '<span class="ccy-flag" style="width:20px;height:14px">' + esc(n.code) + '</span>' : (depth === 0 ? '<span class="ccy-flag" style="width:20px;height:14px"></span>' : '');
        const vis = n.is_show === 1;
        const sortVal = (!n.sort || Number(n.sort) === 0) ? '--' : n.sort;
        return '<tr data-locrow="' + n.id + '">' +
          '<td><div class="flex items-center gap-2" style="padding-left:' + indent + 'px">' + caret + flag + '<span>' + esc(n.name) + '</span></div></td>' +
          '<td class="muted">' + (n.located_in ? esc(n.located_in) : '- -') + '</td>' +
          '<td><div class="flex items-center gap-2">' + toggle(vis, n.name + ' status') + '<span class="muted">' + (vis ? 'Visible' : 'Hidden') + '</span></div></td>' +
          '<td class="muted">' + esc(sortVal) + '</td>' +
          '<td><div class="flex items-center gap-1">' +
            '<button class="set-icon-btn" data-loc-edit="' + n.id + '" title="Edit">' + I.pencil + '</button>' +
            '<button class="set-icon-btn danger" data-loc-del="' + n.id + '" title="Delete">' + I.trash + '</button>' +
          '</div></td>' +
        '</tr>';
      }).join('');
    };

    paint(
      pageHead('Ship locations', 'Set delivery regions at checkout', '<button class="btn btn-primary" data-act="loc-add">Add location</button>') +
      '<div class="panel">' +
        '<div class="card-pad" style="background:#fff;border-bottom:1px solid var(--hair);padding:16px">' +
          '<div class="flex items-center gap-2 flex-wrap">' +
            '<select class="filter-select" style="width:150px"><option value="country">Country/Region</option><option value="locatedIn">Located in</option></select>' +
            '<input class="filter-input" placeholder="Search" style="padding-left:12px;width:268px" />' +
            '<select class="filter-select" style="width:160px"><option>Status</option><option>Visible</option><option>Hidden</option></select>' +
          '</div>' +
        '</div>' +
        '<div style="overflow-x:auto"><table class="tbl loc-table" style="min-width:760px">' +
          '<thead><tr><th>Country/Region</th><th>Located in</th><th style="width:160px">Status</th><th style="width:120px">Sort</th><th style="width:110px">Action</th></tr></thead>' +
          '<tbody id="loc-tbody">' + rowsHtml() + '</tbody>' +
        '</table></div>' +
        '<div class="flex items-center justify-between card-pad"><span class="muted" style="font-size:13px">Total ' + total + ' records</span></div>' +
      '</div>',
      false
    );

    const wire = () => {
      root.querySelectorAll('[data-loc-toggle]').forEach((el) => el.onclick = (e) => {
        e.stopPropagation();
        const id = Number(el.getAttribute('data-loc-toggle'));
        if (locOpen.has(id)) locOpen.delete(id); else locOpen.add(id);
        const tb = root.querySelector('#loc-tbody'); if (tb) { tb.innerHTML = rowsHtml(); wire(); }
      });
      root.querySelectorAll('[data-loc-edit]').forEach((el) => el.onclick = (e) => { e.stopPropagation(); openLocationModal('edit', Number(el.getAttribute('data-loc-edit'))); });
      root.querySelectorAll('[data-loc-del]').forEach((el) => el.onclick = (e) => {
        e.stopPropagation();
        confirm({ title: 'Delete location', content: 'Once deleted, the data cannot be retrieved. Please confirm before proceeding!', okText: 'Delete', danger: true, onOk: () => toast('Location deleted successfully') });
      });
    };
    wire();
    const add = root.querySelector('[data-act="loc-add"]'); if (add) add.onclick = () => openLocationModal('add');
  }

  function findLocNode(nodes, id) {
    for (const n of nodes) {
      if (n.id === id) return n;
      if (n.children) { const f = findLocNode(n.children, id); if (f) return f; }
    }
    return null;
  }

  function openLocationModal(mode, id) {
    const rec = mode === 'edit' ? findLocNode(D.locations.tree, id) : null;
    // flat list of all locations as "Located in" options
    const flatOpts = [];
    const walk = (nodes, prefix) => nodes.forEach((n) => {
      flatOpts.push({ id: n.id, label: (prefix ? prefix + ' > ' : '') + n.name });
      if (n.children) walk(n.children, (prefix ? prefix + ' > ' : '') + n.name);
    });
    walk(D.locations.tree, '');
    const vis = rec ? rec.is_show === 1 : true;
    const body =
      field('Country/Region', rec ? rec.name : '', 'Country/Region') +
      '<div style="margin-bottom:12px"><div class="ctrl-label" style="text-transform:none;margin-bottom:6px">Located in <span style="color:var(--err)">*</span></div>' +
        '<select class="input"' + (mode === 'edit' ? ' disabled' : '') + '><option value="" disabled' + (rec ? '' : ' selected') + '>Please select</option>' +
          flatOpts.map((o) => '<option value="' + o.id + '"' + (rec && rec.located_in && o.label === (rec.located_in) ? ' selected' : '') + '>' + esc(o.label) + '</option>').join('') +
        '</select></div>' +
      '<div style="margin-bottom:12px"><div class="ctrl-label" style="text-transform:none;margin-bottom:6px">Status <span style="color:var(--err)">*</span></div>' +
        '<label class="set-radio' + (vis ? ' on' : '') + '" style="margin-right:16px"><span class="proc-radio">' + (vis ? '<span class="proc-dot"></span>' : '') + '</span>Visible</label>' +
        '<label class="set-radio' + (vis ? '' : ' on') + '"><span class="proc-radio">' + (vis ? '' : '<span class="proc-dot"></span>') + '</span>Hidden</label></div>' +
      '<div><div class="ctrl-label" style="text-transform:none;margin-bottom:6px">Sort</div>' +
        '<div class="flex items-center gap-3"><input class="input" type="number" min="0" placeholder="Sort" value="' + (rec && rec.sort ? rec.sort : '') + '" style="width:200px" />' +
        '<span class="muted" style="font-size:12px">Higher sort show first</span></div></div>';
    modal({ title: mode === 'edit' ? 'Edit location' : 'Add location', width: 620, okText: mode === 'edit' ? 'Update' : 'Add', body,
      onOk: (m, close) => { close(); toast(mode === 'edit' ? 'Updated successfully' : 'Added successfully'); } });
  }

  // ===========================================================================
  // TAB 7 — SHIPPING RATES  ("Shipping rates", centered w-860)
  //   list.tsx -> general.tsx / custom.tsx (profile detail with ZonesPanel +
  //   NoChargeAreas; custom adds profile-name + Products). Rate/Zone modals.
  //   sub-state: rateProfile = null (list) | profile id
  // ===========================================================================
  let rateProfile = null;

  function renderRates() {
    const data = D.rates;
    if (rateProfile == null) {
      const general = data.profiles.find((p) => p.is_general === 1);
      const customs = data.profiles.filter((p) => p.is_general === 0);

      const generalRow = general
        ? '<div class="rate-row" data-profile="' + general.id + '">' +
            '<span class="rate-ico">' + I.globe + '</span>' +
            '<span style="flex:1;text-align:left"><span class="muted" style="font-size:13px">Supported shipping ' + general.zones_count + ' zone(s)</span></span>' +
            '<span class="muted">' + I.chevR + '</span></div>'
        : '';
      const generalCard =
        '<div class="panel card-pad mb-4">' +
          '<div class="mb-2"><div class="text-sm" style="font-weight:600;color:var(--ink)">General shipping rates</div>' +
            '<div class="muted" style="font-size:12.5px">All products that are not in other shipping profiles.</div></div>' +
          generalRow +
        '</div>';

      const customRow = (p) =>
        '<div class="rate-row" data-profile="' + p.id + '">' +
          '<span class="rate-ico">' + I.globe + '</span>' +
          '<span style="flex:1;text-align:left">' +
            '<span class="text-sm" style="font-weight:600;color:var(--ink);display:block">' + esc(p.name) + '</span>' +
            '<span class="muted" style="font-size:12.5px">Includes ' + (p.products_count || 0) + ' product(s), available for shipping to ' + (p.regions_count || 0) + ' region(s)</span>' +
          '</span>' +
          '<span class="muted">' + I.chevR + '</span></div>';
      const customCard =
        '<div class="panel card-pad mb-4">' +
          '<div class="flex items-center justify-between mb-2"><div><div class="text-sm" style="font-weight:600;color:var(--ink)">Custom shipping profile</div>' +
            '<div class="muted" style="font-size:12.5px">Create a shipping profile to add custom rates for groups of products.</div></div>' +
            '<button class="btn btn-primary" data-act="add-profile">Add</button></div>' +
          '<div class="mt-3 flex flex-col gap-3">' + (customs.length ? customs.map(customRow).join('') : '<div class="muted text-sm" style="text-align:center;padding:24px 0">No custom profiles</div>') + '</div>' +
        '</div>';

      paint(
        pageHead('Shipping rates', 'Set shipping fees at checkout.') +
        generalCard + customCard,
        true
      );
      root.querySelectorAll('[data-profile]').forEach((b2) => b2.onclick = () => { rateProfile = Number(b2.getAttribute('data-profile')); renderRates(); });
      const ap = root.querySelector('[data-act="add-profile"]'); if (ap) ap.onclick = () => { rateProfile = 'new'; renderRates(); };
      return;
    }

    renderRateProfile();
  }

  function renderRateProfile() {
    const data = D.rates;
    const isNew = rateProfile === 'new';
    const p = isNew ? null : data.profiles.find((x) => x.id === rateProfile);
    if (!isNew && !p) { rateProfile = null; renderRates(); return; }
    const isCustom = isNew || p.is_general === 0;
    const sym = data.currencySymbol;
    const title = p ? (p.is_general === 1 ? 'General shipping rates' : 'Edit the shipping rates for custom profile') : 'Add the shipping rates for custom profile';

    const rateRule = (rt) => {
      if (rt.condition_type === 'none') return '';
      if (rt.condition_type === 'price') {
        const mn = Number(rt.min_value || 0);
        return rt.max_value == null ? 'Orders ' + sym + mn.toFixed(2) + ' and up' : 'Orders ' + sym + mn.toFixed(2) + '-' + sym + Number(rt.max_value).toFixed(2);
      }
      const mn = Number(rt.min_value || 0);
      return rt.max_value == null ? 'Weight ' + mn.toFixed(2) + 'g and up' : 'Weight ' + mn.toFixed(2) + 'g-' + Number(rt.max_value).toFixed(2) + 'g';
    };
    const ratePrice = (rt) => rt.price === 0
      ? '<span class="rate-free">Free</span>'
      : '<span class="rate-price">' + sym + Number(rt.price).toFixed(2) + '</span>';

    const zones = p ? p.zones : [];
    const zoneBlock = (z) => {
      const areasText = (z.areas && z.areas.length) ? z.areas.join(', ') : (z.region_ids ? z.region_ids.length + ' region(s)' : '');
      const rates = z.rates.length
        ? '<div class="rate-list">' + z.rates.map((rt) =>
            '<div class="rate-item"><div style="min-width:0"><div class="subtle" style="font-weight:500;font-size:13px">' + esc(rt.name) + '</div>' +
              (rateRule(rt) ? '<div class="muted" style="font-size:12px">' + rateRule(rt) + '</div>' : '') + '</div>' +
              '<div class="flex items-center gap-2">' + ratePrice(rt) +
                '<button class="set-icon-btn" data-rate-menu="' + z.id + ':' + rt.id + '" title="More">' + I.dots + '</button></div></div>').join('') + '</div>'
        : '<div class="rate-empty"><div class="muted text-sm">No shipping rates found for this region</div>' +
            '<div style="margin-top:10px"><button class="btn btn-primary" style="height:28px" data-add-rate="' + z.id + '">Add shipping rate</button></div>' +
            '<div style="margin-top:10px;font-size:12px;color:var(--err)">Add shipping to ensure that customers in this area complete the checkout</div></div>';
      return '<div class="zone-block">' +
        '<div class="flex items-center justify-between">' +
          '<div class="flex items-center gap-2"><span class="zone-ico">' + I.truck + '</span><span class="subtle" style="font-weight:600">' + esc(z.name) + '</span></div>' +
          '<div class="flex items-center gap-2">' +
            (z.rates.length ? '<button class="btn btn-gray" style="height:28px" data-add-rate="' + z.id + '">Add shipping rate</button>' : '') +
            '<button class="set-icon-btn" data-zone-menu="' + z.id + '" title="More">' + I.dots + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="muted" style="font-size:12px;margin:4px 0 10px">Includes deliveries to: ' + esc(areasText) + '</div>' +
        rates +
      '</div>';
    };

    const zonesCard =
      '<div class="panel mb-4">' +
        '<div class="flex items-center justify-between card-pad" style="border-bottom:1px solid var(--hair);padding:16px"><div>' +
          '<div class="text-sm" style="font-weight:600;color:var(--ink);font-size:15px">Shipping zones and shipping rates</div>' +
          '<div class="muted" style="font-size:12px;margin-top:2px">Set shipping zones and rates visible to customers at checkout.</div></div>' +
          (zones.length ? '<button class="btn btn-gray" style="height:28px" data-act="add-zone">Add shipping zone</button>' : '') +
        '</div>' +
        (zones.length
          ? '<div class="card-pad flex flex-col gap-3" style="padding:16px">' + zones.map(zoneBlock).join('') + '</div>'
          : '<div class="card-pad" style="text-align:center;padding:40px"><div class="muted text-sm">No shipping zones yet</div>' +
              '<div style="margin-top:10px"><button class="btn btn-primary" style="height:28px" data-act="add-zone">Add shipping zone</button></div></div>') +
      '</div>';

    const noChargeAreas = D.rates.noChargeAreas;
    const noCharge =
      '<div class="panel card-pad mb-4">' +
        '<div class="text-sm" style="font-weight:600;color:var(--ink);margin-bottom:6px">Areas with no shipping charges added</div>' +
        (noChargeAreas.length
          ? '<div class="muted" style="font-size:12px">' + noChargeAreas.length + ' countries/regions: ' + esc(noChargeAreas.join(', ')) + '</div>'
          : '<div class="muted text-sm">No data available</div>') +
      '</div>';

    // custom-profile name + products
    let customHead = '';
    if (isCustom) {
      const prods = (p && p.products) || [];
      const prodRows = prods.length
        ? '<div class="rate-list">' + prods.map((pr) =>
            '<div class="rate-item"><div class="flex items-center gap-3"><span class="prod-thumb">IMG</span>' +
              '<div><div class="text-sm">' + esc(pr.store_name) + '</div>' + (pr.spec_type === 1 ? '<div class="muted" style="font-size:12px">(' + pr.variantNum + ' variants selected)</div>' : '') + '</div></div>' +
              '<button class="set-icon-btn" title="Remove">' + I.x + '</button></div>').join('') + '</div>'
        : '<div class="muted text-sm" style="text-align:center;padding:24px 0">No data available<div style="margin-top:8px"><button class="btn btn-primary" style="height:28px" data-act="add-products">Add products</button></div></div>';
      customHead =
        '<div class="panel card-pad mb-4">' +
          '<div class="text-sm" style="font-weight:600;color:var(--ink);margin-bottom:6px">Custom profile name <span class="muted" style="font-weight:400">(Customers won\'t see this)</span></div>' +
          '<input class="input" maxlength="100" placeholder="Please enter" value="' + esc(p ? p.name : '') + '" /></div>' +
        '<div class="panel card-pad mb-4">' +
          '<div class="flex items-center justify-between mb-3"><div class="text-sm" style="font-weight:600;color:var(--ink);font-size:15px">Products</div>' +
            (prods.length ? '<button class="btn btn-gray" style="height:28px" data-act="add-products">Add products</button>' : '') + '</div>' +
          prodRows +
        '</div>';
    } else {
      // general profile shows a read-only Products panel
      customHead =
        '<div class="panel card-pad mb-4">' +
          '<div class="text-sm" style="font-weight:600;color:var(--ink);font-size:15px">Products</div>' +
          '<div class="muted" style="font-size:12px;margin-top:4px">All products not in other profiles. Newly created products are added to this profile.</div>' +
          '<div class="muted text-sm" style="text-align:center;padding:24px 0;margin-top:8px;border:1px solid var(--hair);border-radius:8px">No data available</div>' +
        '</div>';
    }

    const footer = isCustom
      ? '<div class="flex items-center ' + (isNew ? 'justify-end' : 'justify-between') + '">' +
          (isNew ? '' : '<button class="btn" style="background:var(--err);color:#fff" data-act="del-profile">Delete group profile</button>') +
          '<button class="btn btn-primary" data-act="save">' + (isNew ? 'Add' : 'Update') + '</button>' +
        '</div>'
      : '<div class="flex justify-end">' + updateBtn + '</div>';

    paint(
      '<div class="flex items-center gap-3 mb-4">' +
        '<button class="back-btn" data-act="rate-back" title="Back">' + I.chevL + '</button>' +
        '<div class="page-title" style="font-size:20px">' + esc(title) + '</div>' +
      '</div>' +
      customHead + zonesCard + noCharge + footer,
      true
    );

    const back = root.querySelector('[data-act="rate-back"]'); if (back) back.onclick = () => { rateProfile = null; renderRates(); };
    root.querySelectorAll('[data-act="save"]').forEach((b2) => b2.onclick = () => { toast(isNew ? 'Created successfully' : 'Updated successfully'); if (isNew) { rateProfile = null; renderRates(); } });
    const az = root.querySelector('[data-act="add-zone"]'); if (az) az.onclick = () => openZoneModal('add');
    const ap2 = root.querySelector('[data-act="add-products"]'); if (ap2) ap2.onclick = () => toast('Add products — select products for this profile');
    const dp = root.querySelector('[data-act="del-profile"]'); if (dp) dp.onclick = () => confirm({ title: 'Delete group profile', content: 'Are you sure you want to delete this profile?', okText: 'Delete', danger: true, onOk: () => { toast('Deleted successfully'); rateProfile = null; renderRates(); } });
    root.querySelectorAll('[data-add-rate]').forEach((b2) => b2.onclick = () => openRateModal('add', Number(b2.getAttribute('data-add-rate')), null));
    root.querySelectorAll('[data-rate-menu]').forEach((b2) => b2.onclick = (e) => {
      const [zid, rid] = b2.getAttribute('data-rate-menu').split(':').map(Number);
      openRowMenu(e.currentTarget, [
        { label: 'Edit rate', onClick: () => openRateModal('edit', zid, rid) },
        { label: 'Delete', danger: true, onClick: () => { const z = (p.zones || []).find((x) => x.id === zid); confirm({ title: 'Delete rate', content: 'Are you sure you want to delete "' + (z ? (z.rates.find((r) => r.id === rid) || {}).name : '') + '"?', okText: 'Delete', danger: true, onOk: () => { if (z) z.rates = z.rates.filter((r) => r.id !== rid); renderRateProfile(); } }); } },
      ]);
    });
    root.querySelectorAll('[data-zone-menu]').forEach((b2) => b2.onclick = (e) => {
      const zid = Number(b2.getAttribute('data-zone-menu'));
      openRowMenu(e.currentTarget, [
        { label: 'Edit zone', onClick: () => openZoneModal('edit', zid) },
        { label: 'Delete', danger: true, onClick: () => { const z = (p.zones || []).find((x) => x.id === zid); confirm({ title: 'Delete zone', content: 'Are you sure you want to delete "' + (z ? z.name : '') + '"?', okText: 'Delete', danger: true, onOk: () => { if (p) p.zones = p.zones.filter((x) => x.id !== zid); renderRateProfile(); } }); } },
      ]);
    });
  }

  // tiny dropdown menu anchored to a button (mirrors Ant Dropdown)
  function openRowMenu(anchor, items) {
    document.querySelectorAll('.row-menu').forEach((m) => m.remove());
    const menu = h('<div class="row-menu"></div>');
    menu.innerHTML = items.map((it, i) => '<button class="row-menu-item' + (it.danger ? ' danger' : '') + '" data-i="' + i + '">' + esc(it.label) + '</button>').join('');
    document.body.appendChild(menu);
    const r = anchor.getBoundingClientRect();
    menu.style.top = (r.bottom + window.scrollY + 4) + 'px';
    menu.style.left = (r.right + window.scrollX - menu.offsetWidth) + 'px';
    menu.querySelectorAll('[data-i]').forEach((el) => el.onclick = () => { const it = items[Number(el.getAttribute('data-i'))]; menu.remove(); it.onClick(); });
    setTimeout(() => {
      const close = (e) => { if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', close); } };
      document.addEventListener('click', close);
    }, 0);
  }

  function openZoneModal(mode, zoneId) {
    const data = D.rates;
    const p = data.profiles.find((x) => x.id === rateProfile);
    const z = mode === 'edit' && p ? (p.zones || []).find((x) => x.id === zoneId) : null;
    const regionNames = [];
    const walk = (nodes) => nodes.forEach((n) => { regionNames.push(n.name); if (n.children) walk(n.children); });
    walk(D.locations.tree);
    const selected = z && z.areas ? z.areas : [];
    const body =
      '<div style="margin-bottom:16px"><div class="ctrl-label" style="text-transform:none;margin-bottom:6px">Shipping zone name <span class="muted" style="font-weight:400">(Customers won\'t see this)</span></div>' +
        '<input class="input" maxlength="100" placeholder="Please enter shipping zone name" value="' + esc(z ? z.name : '') + '" /></div>' +
      '<div><div class="ctrl-label" style="text-transform:none;margin-bottom:6px">Shipping zone</div>' +
        '<div class="zone-region-pick">' +
          regionNames.slice(0, 12).map((nm) =>
            '<label class="edit-check" style="padding:5px 0"><input type="checkbox"' + (selected.includes(nm) ? ' checked' : '') + ' /><span>' + esc(nm) + '</span></label>').join('') +
        '</div></div>';
    modal({ title: mode === 'edit' ? 'Edit shipping zone' : 'Add shipping zone', width: 560, okText: mode === 'edit' ? 'Done' : 'Add', body,
      onOk: (m, close) => { close(); toast('Shipping zone saved'); } });
  }

  function openRateModal(mode, zoneId, rateId) {
    const data = D.rates;
    const p = data.profiles.find((x) => x.id === rateProfile);
    const zone = p ? (p.zones || []).find((z) => z.id === zoneId) : null;
    const rt = (mode === 'edit' && zone) ? (zone.rates.find((r) => r.id === rateId) || {}) : {};
    const sym = data.currencySymbol;
    const cond = rt.condition_type || 'none';
    const hasCond = cond === 'price' || cond === 'weight';

    const condRadio = (val, label) =>
      '<label class="set-radio' + (cond === val ? ' on' : '') + '" data-radio="cond" data-val="' + val + '" style="margin-right:16px"><span class="proc-radio">' + (cond === val ? '<span class="proc-dot"></span>' : '') + '</span>' + esc(label) + '</label>';

    const isPrice = cond === 'price';
    const minMaxBlock = (unit, before) =>
      '<div class="flex items-center gap-3" style="margin-top:8px"><div class="text-sm" style="width:140px">Minimum ' + unit + ':</div>' +
        '<div class="set-addon">' + (before ? '<span class="set-addon-prefix">' + esc(sym) + '</span>' : '') + '<input class="input" type="number" min="0" step="0.01" value="' + (rt.min_value != null ? rt.min_value : '') + '" style="width:120px' + (before ? ';border-top-left-radius:0;border-bottom-left-radius:0' : '') + '" />' + (before ? '' : '<span class="set-addon-suffix">g</span>') + '</div></div>' +
      '<div class="flex items-center gap-3" style="margin-top:8px"><div class="text-sm" style="width:140px">Maximum ' + unit + ':</div>' +
        '<div class="set-addon">' + (before ? '<span class="set-addon-prefix">' + esc(sym) + '</span>' : '') + '<input class="input" type="number" min="0" step="0.01" placeholder="No limit" value="' + (rt.max_value != null ? rt.max_value : '') + '" style="width:120px' + (before ? ';border-top-left-radius:0;border-bottom-left-radius:0' : '') + '" />' + (before ? '' : '<span class="set-addon-suffix">g</span>') + '</div></div>';

    const body =
      '<div style="margin-bottom:14px"><div class="ctrl-label" style="text-transform:none;margin-bottom:6px">Shipping rate name <span class="muted" style="font-weight:400">(Displayed during checkout when the customer chooses a logistics option. PayPal limits this to 24 characters — longer names may cause checkout errors.)</span></div>' +
        '<input class="input" maxlength="24" placeholder="Please enter shipping rate name" value="' + esc(rt.name || '') + '" list="rate-name-sugg" />' +
        '<datalist id="rate-name-sugg">' + data.rateNameSuggestions.map((s) => '<option value="' + esc(s) + '"></option>').join('') + '</datalist></div>' +
      '<div style="margin-bottom:14px"><div class="ctrl-label" style="text-transform:none;margin-bottom:6px">Additional description</div>' +
        '<textarea class="input" rows="3" maxlength="100" placeholder="Additional description for logistic timeliness, delivery noticeand other information, which will be displayed when there is no freight merge. (Optional)" style="height:auto;padding:8px 12px;resize:vertical">' + esc(rt.description || '') + '</textarea></div>' +
      '<div style="margin-bottom:12px"><div class="ctrl-label" style="text-transform:none;margin-bottom:6px">Price:</div>' +
        '<div class="set-addon"><span class="set-addon-prefix">' + esc(sym) + '</span><input class="input" type="number" min="0" step="0.01" value="' + (rt.price != null ? rt.price : '') + '" style="width:160px;border-top-left-radius:0;border-bottom-left-radius:0" /></div></div>' +
      '<div style="margin-bottom:10px"><a class="lnk" data-act="toggle-cond">' + (hasCond ? 'Delete conditions' : 'More pricing options') + '</a></div>' +
      '<div data-cond-wrap style="display:' + (hasCond ? 'block' : 'none') + '">' +
        '<div class="ctrl-label" style="text-transform:none;margin-bottom:6px">Charging method <span class="muted" style="font-weight:400">(Conditions are inclusive on both ends: Minimum ≤ value ≤ Maximum)</span></div>' +
        '<div style="margin-bottom:4px">' + condRadio('weight', 'Based on item weight') + condRadio('price', 'Based on order price') + '</div>' +
        '<div data-minmax>' + (cond === 'weight' ? minMaxBlock('weight', false) : minMaxBlock('price', true)) + '</div>' +
      '</div>' +
      '<div style="margin-top:14px"><div class="ctrl-label" style="text-transform:none;margin-bottom:8px">Checkout preview</div>' +
        '<div class="checkout-preview"><div class="checkout-preview-row"><div style="max-width:80%"><div class="text-sm" style="font-weight:500">' + esc(rt.name || 'Shipping rate name') + '</div>' +
          '<div class="muted" style="font-size:12px">' + esc(rt.description || 'Additional description') + '</div></div>' +
          '<div class="text-sm" style="font-weight:500">' + (Number(rt.price || 0) === 0 ? '<span class="rate-free">Free</span>' : sym + Number(rt.price || 0).toFixed(2)) + '</div></div></div>' +
      '</div>';

    const ctrl = modal({ title: mode === 'edit' ? 'Edit shipping rate' : 'Add shipping rate', width: 640, okText: mode === 'edit' ? 'Done' : 'Add', body,
      onOk: (m, close) => { close(); toast('Shipping rate saved'); } });

    // toggle "More pricing options"
    const tog = ctrl.m.querySelector('[data-act="toggle-cond"]');
    const wrap = ctrl.m.querySelector('[data-cond-wrap]');
    if (tog) tog.onclick = () => {
      const open = wrap.style.display === 'none';
      wrap.style.display = open ? 'block' : 'none';
      tog.textContent = open ? 'Delete conditions' : 'More pricing options';
    };
    // charging-method radio toggle + swap min/max units
    const wireCond = () => ctrl.m.querySelectorAll('[data-radio="cond"]').forEach((el) => el.onclick = () => {
      const val = el.getAttribute('data-val');
      ctrl.m.querySelectorAll('[data-radio="cond"]').forEach((s) => { s.classList.remove('on'); const d = s.querySelector('.proc-radio'); if (d) d.innerHTML = ''; });
      el.classList.add('on'); const dot = el.querySelector('.proc-radio'); if (dot) dot.innerHTML = '<span class="proc-dot"></span>';
      const mm = ctrl.m.querySelector('[data-minmax]');
      if (mm) mm.innerHTML = val === 'weight' ? minMaxBlock('weight', false) : minMaxBlock('price', true);
    });
    wireCond();
  }

  // ===========================================================================
  // MODAL (shared) — mirrors the orders prototype modal
  // ===========================================================================
  function modal({ title, body, width, okText, onOk, extraLeft, onExtra, danger, hideCancel, okStyle }) {
    const backdrop = h('<div class="modal-backdrop"></div>');
    const m = h('<div class="modal"></div>');
    if (width) m.style.width = width + 'px';
    m.style.maxWidth = 'calc(100vw - 24px)';
    m.innerHTML =
      '<div class="modal-head flex items-center justify-between"><span>' + esc(title) + '</span>' +
        '<span class="drawer-x" data-x style="cursor:pointer">' + I.x + '</span></div>' +
      '<div class="modal-body" style="max-height:70vh;overflow:auto">' + body + '</div>' +
      '<div class="modal-foot" style="justify-content:' + (extraLeft ? 'space-between' : 'flex-end') + '">' +
        (extraLeft || '') +
        '<div class="flex gap-2">' + (hideCancel ? '' : '<button class="btn btn-default" data-cancel>Cancel</button>') +
        '<button class="btn ' + (danger || okStyle ? '' : 'btn-primary') + '" ' + (danger ? 'style="background:var(--err);color:#fff"' : (okStyle ? 'style="' + okStyle + '"' : '')) + ' data-ok>' + (okText || 'Save') + '</button></div></div>';
    backdrop.appendChild(m); document.body.appendChild(backdrop);
    const close = () => backdrop.remove();
    m.querySelector('[data-x]').onclick = close;
    const cancelBtn = m.querySelector('[data-cancel]'); if (cancelBtn) cancelBtn.onclick = close;
    backdrop.onclick = (e) => { if (e.target === backdrop) close(); };
    m.querySelector('[data-ok]').onclick = () => onOk(m, close);
    // submit on Enter from a text input (textarea / Shift+Enter keep newline behavior)
    m.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && e.target && e.target.tagName === 'INPUT') {
        e.preventDefault();
        const okBtn = m.querySelector('[data-ok]');
        if (okBtn) okBtn.click();
      }
    });
    const disc = m.querySelector('[data-disc]'); if (disc && onExtra) disc.onclick = () => onExtra(m, close);
    // generic radio/checkbox visual toggles inside modal (skip ones wired by caller)
    m.querySelectorAll('.set-radio:not([data-radio]), .set-radio2').forEach((el) => el.onclick = () => {
      const grp = el.parentElement;
      grp.querySelectorAll('.set-radio, .set-radio2').forEach((s) => { s.classList.remove('on'); const d = s.querySelector('.proc-radio'); if (d) d.innerHTML = ''; });
      el.classList.add('on'); const dot = el.querySelector('.proc-radio'); if (dot) dot.innerHTML = '<span class="proc-dot"></span>';
    });
    return { m, close };
  }

  // ===========================================================================
  // ROUTER  (SPA: shell passes `rest` = the part after #/settings/)
  // sub-page ids: base | payments | currency | metafields |
  //   shippable-locations | shipping-rates. Deeper segments pre-seed drill state.
  // ===========================================================================
  // ===========================================================================
  // V1.129 Staff and permissions — Roles + Staff (replaces the earlier stubs).
  // Adding staff is an invitation (PRD: BestCheckout：Staff 邀请与账号激活 v2).
  // Email already has a BestCheckout account -> Active + "added" email.
  // No account -> Invited + invitation email (7 days). Inactive only via Edit staff.
  // Mock data is module-scoped so the CRUD flows mutate and re-render in place.
  // ===========================================================================
  const ROLE_NAMES = ['Administrator', 'Operations Specialist', 'Customer Service Representative', 'Order Specialist'];
  const PERM_TREE = [
    { title: 'Overview', children: ['View overview'] },
    { title: 'Purchase flows', children: ['Purchase flow list', 'Create purchase flow', 'Edit purchase flow', 'Publish purchase flow'] },
    { title: 'Checkout pages', children: ['Page list', 'Create page', 'Edit page'] },
    { title: 'Bundles', children: ['Bundle list', 'Create bundle', 'Edit bundle'] },
    { title: 'Subscriptions', children: ['Subscription list', 'Create subscription', 'Edit subscription', 'Contract list', 'Contract detail', 'Cancel contract', 'Retry payment'] },
    { title: 'Orders', children: ['Order list', 'Order detail', 'Refund', 'Note'] },
    { title: 'Settings', children: ['Shopify connection', 'Checkout domain', 'Payment services', 'Integrations', 'Email notifications', 'Languages', 'Roles', 'Staff'] },
  ];
  const ALL_LEAVES = PERM_TREE.reduce((a, p) => a.concat(p.children), []);
  let rolesData = [
    { role: 'Administrator', desc: 'Full access to all features and settings', members: 2, perms: ALL_LEAVES.slice() },
    { role: 'Operations Specialist', desc: 'Manages purchase flows, checkout pages, and orders', members: 1, perms: ['Purchase flow list', 'Create purchase flow', 'Edit purchase flow', 'Publish purchase flow', 'Page list', 'Create page', 'Edit page', 'Bundle list', 'Create bundle', 'Edit bundle', 'Order list', 'Order detail'] },
    { role: 'Customer Service Representative', desc: 'Handles order questions and refunds', members: 1, perms: ['Order list', 'Order detail', 'Note', 'Refund'] },
    { role: 'Order Specialist', desc: '', members: 1, perms: ['Order list', 'Order detail', 'Note'] },
  ];
  const STAFF_DAY_MS = 24 * 60 * 60 * 1000;
  const STAFF_INVITE_DAYS = 7;
  const staffExpiresIn = (days) => Date.now() + days * STAFF_DAY_MS;
  let staffData = [
    { email: 'zhaoqi@gmail.com', role: ['Order Specialist'], name: 'Zhao Qi', status: 'Invited', expiresAt: staffExpiresIn(5) },
    { email: 'sunba@outlook.com', role: ['Customer Service Representative'], name: 'Sun Ba', status: 'Invited', expiresAt: staffExpiresIn(-2) },
    { email: 'zhangsan@gmail.com', role: ['Administrator'], name: 'Zhang San', status: 'Active' },
    { email: 'lisi@gmail.com', role: ['Operations Specialist'], name: 'Li Si', status: 'Inactive' },
    { email: 'wangwu@gmail.com', role: ['Customer Service Representative'], name: 'Wang Wu', status: 'Active' },
    { email: 'liuma@gmail.com', role: ['Order Specialist'], name: 'Liu Ma', status: 'Active' },
    { email: 'chenliu@gmail.com', role: ['Administrator'], name: 'Chen Liu', status: 'Inactive' },
  ];
  const STAFF_PILL = { 'Active': 'pill-green', 'Invited': 'pill-yellow', 'Inactive': 'pill-gray' };
  const ALL_STATUSES = ['Active', 'Invited', 'Inactive'];
  // Prototype stand-in for the SSO account lookup: these emails (and any @lavenderlabs.co address)
  // already have a BestCheckout account; every other email gets an invitation.
  const STAFF_REGISTERED = ['zhangsan@gmail.com', 'lisi@gmail.com', 'wangwu@gmail.com', 'liuma@gmail.com', 'chenliu@gmail.com', 'hello@lavenderlabs.co',
    // Signed up on their own after the invitation expired, so Resend grants access directly.
    'sunba@outlook.com'];
  const staffHasAccount = (email) => { const e = String(email || '').trim().toLowerCase(); return STAFF_REGISTERED.indexOf(e) >= 0 || /@lavenderlabs\.co$/.test(e); };
  const staffStoreName = () => (window.SITE && window.SITE.store) || 'a BestCheckout store';
  const staffFmtDate = (ms) => new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const SP_SEND = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4Z"/></svg>';

  // inline svgs scoped to these pages
  const SP_X = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  const SP_CARET = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
  const SP_CHEVR = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>';

  const SP_STYLES = `
  .sp-wrap { width: 100%; max-width: none; margin: 0; }
  .sp-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 18px; }
  .sp-sub { color: var(--ink-muted); font-size: 13px; margin-top: 4px; }
  .sp-actions { display: flex; align-items: center; gap: 10px; flex: none; }
  .sp-card { border: 1px solid var(--hair); border-radius: 12px; overflow: visible; background: #fff; }
  .sp-filter { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-bottom: 1px solid var(--hair); }
  .sp-search { display: flex; align-items: center; height: 36px; border: 1px solid var(--ctl); border-radius: 8px; overflow: hidden; background: #fff; }
  .sp-search .lbl { display: flex; align-items: center; height: 100%; padding: 0 12px; font-size: 13px; font-weight: 600; color: var(--ink); background: var(--panel); border-right: 1px solid var(--hair); }
  .sp-search input { height: 100%; min-width: 240px; padding: 0 12px; border: 0; outline: 0; font-size: 13px; color: var(--ink); background: transparent; }
  .sp-search .ui-select { border: 0 !important; border-right: 1px solid var(--hair) !important; border-radius: 0 !important; height: 100%; background: var(--panel); min-width: 92px; }
  .sp-field-sel { min-width: 92px; }
  .sp-dd { position: relative; }
  .sp-dd-btn { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 12px; border: 1px solid var(--ctl); border-radius: 8px; background: #fff; font-size: 13px; color: var(--ink); cursor: pointer; }
  .sp-dd-btn svg { color: var(--ink-muted); }
  .sp-dd-menu { position: absolute; top: 42px; left: 0; min-width: 100%; width: max-content; background: #fff; border: 1px solid var(--hair); border-radius: 8px; box-shadow: var(--float-shadow); padding: 6px; z-index: 50; }
  .sp-dd-menu[hidden] { display: none; }
  .sp-opt { display: flex; align-items: center; gap: 9px; padding: 7px 8px; border-radius: 6px; font-size: 13px; color: var(--ink-body); cursor: pointer; }
  .sp-opt:hover { background: var(--panel); }
  .sp-opt input { width: 15px; height: 15px; accent-color: var(--brand); }
  .sp-chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 16px; }
  .sp-chips:not(:empty) { padding: 12px 16px 2px; }
  .sp-chip { display: inline-flex; align-items: center; gap: 8px; padding: 5px 10px; border-radius: 6px; background: #eef2ff; color: #33415c; font-size: 12.5px; }
  .sp-chip button { display: inline-flex; border: 0; background: none; color: #7587b0; cursor: pointer; padding: 0; }
  .sp-ellip { display: inline-block; max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: bottom; }
  .sp-card .tbl tbody tr:last-child td { border-bottom: 0; }
  .sp-td-fill { max-width: 0; }
  .sp-td-fill .sp-ellip { max-width: 100%; }
  .sp-th-role { min-width: 120px; }
  .sp-foot { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-top: 1px solid var(--hair); }
  .sp-empty { padding: 56px 0; text-align: center; color: var(--ink-muted); font-size: 13px; }
  .sp-icon-btn { display: inline-grid; place-items: center; width: 30px; height: 30px; border-radius: 7px; border: 0; background: transparent; color: var(--ink-muted); cursor: pointer; }
  .sp-icon-btn:hover { background: var(--panel); color: var(--ink); }
  .sp-icon-btn.danger:hover { color: var(--err); }
  /* modal form fields */
  .sp-field { margin-bottom: 16px; }
  .sp-label { display: block; margin-bottom: 7px; font-size: 13.5px; font-weight: 600; color: #2f3542; }
  .sp-input-wrap { position: relative; }
  .sp-input { width: 100%; height: 42px; padding: 0 54px 0 14px; border: 1px solid var(--ctl); border-radius: 6px; font-size: 14px; color: var(--ink); box-sizing: border-box; outline: none; }
  .sp-input:focus { border-color: var(--brand); box-shadow: 0 0 0 2px rgb(0 102 230 / 8%); }
  .sp-input.err { border-color: var(--err); }
  .sp-input[disabled] { background: var(--panel); color: var(--ink-muted); }
  .sp-cnt { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); font-size: 12px; color: var(--ink-muted); }
  .sp-err { margin-top: 6px; color: var(--err); font-size: 13px; }
  .sp-err:empty { display: none; }
  /* permission tree */
  .perm-tree { border: 1px solid var(--hair); border-radius: 8px; padding: 6px 6px; max-height: 280px; overflow: auto; }
  .perm-row { display: flex; align-items: center; gap: 4px; padding: 3px 6px; }
  .perm-caret { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; padding: 0; border: 0; background: none; color: var(--ink-muted); cursor: pointer; transition: transform .12s; flex: none; }
  .perm-caret.open { transform: rotate(90deg); }
  .perm-children { padding-left: 30px; padding-bottom: 4px; display: flex; flex-direction: column; }
  .perm-children[hidden] { display: none; }
  .chk { display: inline-flex; align-items: center; gap: 8px; font-size: 13.5px; color: var(--ink-body); cursor: pointer; padding: 4px 0; }
  .chk input { width: 15px; height: 15px; accent-color: var(--brand); cursor: pointer; flex: none; }
  /* role multi-select */
  .sp-ms-box { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 42px; padding: 6px 12px; border: 1px solid var(--ctl); border-radius: 6px; cursor: pointer; }
  .sp-ms-box.err { border-color: var(--err); }
  .sp-ms-ph { color: var(--ink-muted); font-size: 14px; }
  .sp-ms-val { display: flex; flex-wrap: wrap; gap: 6px; }
  .sp-ms-tag { background: #f0f1f3; border-radius: 4px; padding: 2px 8px; font-size: 13px; color: var(--ink); }
  .sp-ms { position: relative; }
  .sp-ms-list { position: absolute; top: calc(100% + 4px); left: 0; right: 0; z-index: 30; background: #fff; border: 1px solid var(--hair); border-radius: 8px; padding: 4px; box-shadow: 0 8px 24px rgba(15,23,42,.12); max-height: 220px; overflow: auto; }
  .sp-ms-list[hidden] { display: none; }
  .sp-ms-list.sp-ms-list-float { position: fixed; right: auto; z-index: 80; }
  .sp-ms-list .chk { display: flex; width: 100%; padding: 7px 10px; border-radius: 6px; box-sizing: border-box; }
  .sp-ms-list .chk:hover { background: #f5f6f8; }
  /* radio (Active/Inactive) */
  .sp-radio { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; color: var(--ink-body); cursor: pointer; margin-right: 28px; }
  .sp-radio input { width: 15px; height: 15px; accent-color: var(--brand); }
  .sp-status-cell { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
  .sp-status-sub { font-size: 12px; color: var(--ink-muted); }
  .sp-status-sub.expired { color: var(--err); }
  .sp-readonly { display: flex; align-items: center; min-height: 24px; font-size: 13px; color: var(--ink-body); }
  .sp-proto { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; margin: -6px 0 14px; padding: 8px 12px; border: 1px dashed #c9d2e3; border-radius: 8px; background: #f8fafc; color: var(--ink-muted); font-size: 12px; }
  .sp-proto a { color: var(--brand); text-decoration: none; font-weight: 600; }
  .sp-proto a:hover { text-decoration: underline; }
  `;

  function spPager() {
    return '<div class="pg"><button class="pg-item" disabled>&lsaquo;</button><button class="pg-item active">1</button><button class="pg-item" disabled>&rsaquo;</button><span class="muted" style="margin-left:8px;font-size:13px">20 / page</span></div>';
  }

  // ---- permission tree (Add/Edit role) ----
  function permTreeHtml(checked) {
    checked = checked || [];
    const cset = new Set(checked);
    return '<div class="perm-tree">' + PERM_TREE.map((p, i) => {
      const childCount = p.children.filter((c) => cset.has(c)).length;
      const allOn = childCount === p.children.length;
      const kids = p.children.map((c) =>
        '<label class="chk"><input type="checkbox" data-leaf="' + esc(c) + '" data-parent="' + i + '"' + (cset.has(c) ? ' checked' : '') + '/><span>' + esc(c) + '</span></label>'
      ).join('');
      return '<div class="perm-node">' +
        '<div class="perm-row"><button type="button" class="perm-caret" data-caret="' + i + '">' + SP_CHEVR + '</button>' +
          '<label class="chk"><input type="checkbox" data-grp="' + i + '"' + (allOn ? ' checked' : '') + '/><span style="font-weight:600">' + esc(p.title) + '</span></label></div>' +
        '<div class="perm-children" data-children="' + i + '" hidden>' + kids + '</div>' +
      '</div>';
    }).join('') + '</div>';
  }
  function wirePermTree(m) {
    m.querySelectorAll('[data-caret]').forEach((btn) => {
      btn.onclick = () => {
        const i = btn.getAttribute('data-caret');
        const kids = m.querySelector('[data-children="' + i + '"]');
        const open = kids.hasAttribute('hidden');
        if (open) kids.removeAttribute('hidden'); else kids.setAttribute('hidden', '');
        btn.classList.toggle('open', open);
      };
    });
    const syncGroup = (i) => {
      const grp = m.querySelector('[data-grp="' + i + '"]');
      const kids = Array.from(m.querySelectorAll('[data-parent="' + i + '"]'));
      const on = kids.filter((k) => k.checked).length;
      grp.checked = on === kids.length && on > 0;
      grp.indeterminate = on > 0 && on < kids.length;
    };
    m.querySelectorAll('[data-grp]').forEach((grp) => {
      grp.onclick = () => {
        const i = grp.getAttribute('data-grp');
        m.querySelectorAll('[data-parent="' + i + '"]').forEach((k) => { k.checked = grp.checked; });
        grp.indeterminate = false;
      };
    });
    m.querySelectorAll('[data-leaf]').forEach((leaf) => {
      leaf.addEventListener('change', () => syncGroup(leaf.getAttribute('data-parent')));
    });
    PERM_TREE.forEach((p, i) => syncGroup(i));
  }
  function collectPerms(m) {
    return Array.from(m.querySelectorAll('[data-leaf]:checked')).map((c) => c.getAttribute('data-leaf'));
  }
  function wireCounter(m, id) {
    const inp = m.querySelector('#' + id), cnt = m.querySelector('#' + id + '-cnt');
    const upd = () => { if (cnt) cnt.textContent = inp.value.length + '/100'; };
    inp.addEventListener('input', upd); upd();
  }

  // ---- role multi-select (Add/Edit staff) ----
  function roleSelectHtml(selected) {
    selected = selected || [];
    const box = selected.length
      ? '<div class="sp-ms-val">' + selected.map((r) => '<span class="sp-ms-tag">' + esc(r) + '</span>').join('') + '</div>'
      : '<span class="sp-ms-ph">Select role</span>';
    const opts = ROLE_NAMES.map((r) => '<label class="chk"><input type="checkbox" data-role value="' + esc(r) + '"' + (selected.indexOf(r) >= 0 ? ' checked' : '') + '/><span>' + esc(r) + '</span></label>').join('');
    return '<div class="sp-ms"><div class="sp-ms-box" data-ms-box>' + box + '<span style="color:var(--ink-muted);flex:none">' + SP_CARET + '</span></div>' +
      '<div class="sp-ms-list" data-ms-list hidden>' + opts + '</div></div>';
  }
  function wireRoleSelect(m) {
    const box = m.querySelector('[data-ms-box]'), list = m.querySelector('[data-ms-list]');
    // Float the list on the overlay layer so the modal body's scroll area can't clip it.
    const layer = m.closest('.modal-backdrop') || document.body;
    layer.appendChild(list);
    list.classList.add('sp-ms-list-float');
    m.__roleList = list;
    const place = () => {
      const r = box.getBoundingClientRect();
      const h = Math.min(list.scrollHeight, 240);
      const below = window.innerHeight - r.bottom - 8;
      const top = below >= h || below >= r.top ? r.bottom + 4 : Math.max(8, r.top - 4 - h);
      list.style.left = r.left + 'px';
      list.style.top = top + 'px';
      list.style.width = r.width + 'px';
    };
    const open = () => { list.removeAttribute('hidden'); place(); };
    const close = () => list.setAttribute('hidden', '');
    const toggle = () => { if (list.hasAttribute('hidden')) open(); else close(); };
    box.onclick = toggle;
    const onDown = (e) => {
      if (!list.isConnected) { document.removeEventListener('mousedown', onDown, true); return; }
      if (!list.contains(e.target) && !box.contains(e.target)) close();
    };
    document.addEventListener('mousedown', onDown, true);
    const onMove = () => { if (!list.isConnected) { window.removeEventListener('resize', onMove); return; } if (!list.hasAttribute('hidden')) place(); };
    window.addEventListener('resize', onMove);
    const body = m.querySelector('.modal-body'); if (body) body.addEventListener('scroll', onMove);
    m.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    const redraw = () => {
      const sel = collectRoles(m);
      box.innerHTML = (sel.length
        ? '<div class="sp-ms-val">' + sel.map((r) => '<span class="sp-ms-tag">' + esc(r) + '</span>').join('') + '</div>'
        : '<span class="sp-ms-ph">Select role</span>') + '<span style="color:var(--ink-muted);flex:none">' + SP_CARET + '</span>';
      box.onclick = toggle;
      if (!list.hasAttribute('hidden')) place();
    };
    list.querySelectorAll('[data-role]').forEach((c) => c.addEventListener('change', redraw));
  }
  function collectRoles(m) { return Array.from((m.__roleList || m).querySelectorAll('[data-role]:checked')).map((c) => c.value); }
  function setErr(m, key, msg) {
    const el = m.querySelector('[data-err="' + key + '"]'); if (el) el.textContent = msg || '';
  }

  // ===================== ROLES =====================
  let roleQuery = '';
  function roleRowsHtml() {
    const list = rolesData.filter((r) => !roleQuery || r.role.toLowerCase().indexOf(roleQuery.toLowerCase()) >= 0);
    if (!list.length) return '<tr><td colspan="4"><div class="sp-empty">No data</div></td></tr>';
    return list.map((r) => {
      const desc = r.desc ? '<span class="sp-ellip" title="' + esc(r.desc) + '">' + esc(r.desc) + '</span>' : '<span class="muted">- -</span>';
      return '<tr data-role="' + esc(r.role) + '">' +
        '<td style="font-weight:500;color:var(--ink)">' + esc(r.role) + '</td>' +
        '<td class="muted">' + desc + '</td>' +
        '<td>' + r.members + '</td>' +
        '<td><div class="flex" style="gap:2px"><button class="sp-icon-btn icon-tip" data-edit aria-label="Edit">' + I.pencil + '</button><button class="sp-icon-btn icon-tip danger" data-del aria-label="Delete">' + I.trash + '</button></div></td>' +
      '</tr>';
    }).join('');
  }
  function refreshRoles(scope) {
    scope.querySelector('#sp-rbody').innerHTML = roleRowsHtml();
    scope.querySelector('#sp-rchips').innerHTML = roleQuery
      ? '<span class="sp-chip">Role: ' + esc(roleQuery) + ' <button data-clear>' + SP_X + '</button></span>' : '';
    wireRoleRows(scope);
  }
  function wireRoleRows(scope) {
    scope.querySelectorAll('#sp-rbody [data-edit]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); openRoleModal(b.closest('tr').getAttribute('data-role')); });
    scope.querySelectorAll('#sp-rbody [data-del]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); deleteRole(b.closest('tr').getAttribute('data-role')); });
    const clear = scope.querySelector('#sp-rchips [data-clear]');
    if (clear) clear.onclick = () => { roleQuery = ''; scope.querySelector('#sp-role-q').value = ''; refreshRoles(scope); };
  }
  function renderRoles() {
    paint('<style>' + SP_STYLES + '</style>' +
      '<div class="sp-wrap">' +
        '<div class="sp-head"><div><div class="page-title">Roles</div><div class="sp-sub">Manage staff roles and access permissions</div></div>' +
          '<button class="btn btn-primary" data-add>Add role</button></div>' +
        '<div class="sp-card">' +
          '<div class="sp-filter"><div class="sp-search"><span class="lbl">Role</span><input id="sp-role-q" placeholder="Search" value="' + esc(roleQuery) + '"/></div></div>' +
          '<div class="sp-chips" id="sp-rchips"></div>' +
          '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Role</th><th>Description</th><th style="width:120px">Member</th><th style="width:120px">Action</th></tr></thead><tbody id="sp-rbody"></tbody></table></div>' +
          '<div class="sp-foot"><span class="muted">Total ' + rolesData.length + ' records</span>' + spPager() + '</div>' +
        '</div>' +
      '</div>', false);
    const scope = root;
    refreshRoles(scope);
    scope.querySelector('[data-add]').onclick = () => openRoleModal(null);
    const q = scope.querySelector('#sp-role-q');
    q.addEventListener('input', () => { roleQuery = q.value.trim(); refreshRoles(scope); q.focus(); });
  }
  function openRoleModal(roleName) {
    const existing = roleName ? rolesData.find((r) => r.role === roleName) : null;
    const body =
      '<div class="sp-field"><label class="sp-label">Role</label><div class="sp-input-wrap"><input id="r-name" class="sp-input" maxlength="100" placeholder="Example: Order Specialist" value="' + esc(existing ? existing.role : '') + '"/><span class="sp-cnt" id="r-name-cnt">0/100</span></div><div class="sp-err" data-err="r-name"></div></div>' +
      '<div class="sp-field"><label class="sp-label">Description</label><div class="sp-input-wrap"><input id="r-desc" class="sp-input" maxlength="100" placeholder="Example: Handles order questions and refunds" value="' + esc(existing ? existing.desc : '') + '"/><span class="sp-cnt" id="r-desc-cnt">0/100</span></div></div>' +
      '<div class="sp-field"><label class="sp-label">Permission</label>' + permTreeHtml(existing ? existing.perms : []) + '<div class="sp-err" data-err="perm"></div></div>';
    const ref = modal({
      title: existing ? 'Edit role' : 'Add role', width: 560, okText: existing ? 'Update' : 'Add', body,
      onOk: (m, close) => {
        const name = m.querySelector('#r-name').value.trim();
        const desc = m.querySelector('#r-desc').value.trim();
        const perms = collectPerms(m);
        setErr(m, 'r-name', ''); setErr(m, 'perm', ''); m.querySelector('#r-name').classList.remove('err');
        let ok = true;
        if (!name) { setErr(m, 'r-name', 'Please enter role'); m.querySelector('#r-name').classList.add('err'); ok = false; }
        else if (rolesData.some((r) => r.role.toLowerCase() === name.toLowerCase() && (!existing || r.role !== existing.role))) { setErr(m, 'r-name', 'Role already exist'); m.querySelector('#r-name').classList.add('err'); ok = false; }
        if (!perms.length) { setErr(m, 'perm', 'Please select permission'); ok = false; }
        if (!ok) return;
        if (existing) { existing.role = name; existing.desc = desc; existing.perms = perms; toast('Updated successfully'); }
        else { rolesData.push({ role: name, desc, members: 0, perms }); toast('Added successfully'); }
        close(); renderRoles();
      },
    });
    wireCounter(ref.m, 'r-name'); wireCounter(ref.m, 'r-desc'); wirePermTree(ref.m);
  }
  function deleteRole(roleName) {
    const r = rolesData.find((x) => x.role === roleName);
    confirm({
      title: 'Confirm to delete?', okText: 'Confirm', danger: true,
      content: 'Once deleted, the data cannot be retrieved. Please confirm before proceeding!',
      onOk: () => {
        if (r && r.members > 0) { toast('Failed to delete. This role is currently in use'); return; }
        rolesData = rolesData.filter((x) => x.role !== roleName);
        toast('Deleted successfully'); renderRoles();
      },
    });
  }

  // ===================== STAFF =====================
  let staffField = 'Email', staffQuery = '', staffStatuses = [];
  function staffMatch(s) {
    if (staffStatuses.length && staffStatuses.indexOf(s.status) < 0) return false;
    if (!staffQuery) return true;
    const q = staffQuery.toLowerCase();
    const val = staffField === 'Email' ? s.email : staffField === 'Name' ? s.name : s.role.join(', ');
    return String(val).toLowerCase().indexOf(q) >= 0;
  }
  function staffActions(s) {
    return '<button class="sp-icon-btn icon-tip" data-edit aria-label="Edit">' + I.pencil + '</button>' +
      (s.status === 'Invited' ? '<button class="sp-icon-btn icon-tip" data-resend aria-label="Resend invitation">' + SP_SEND + '</button>' : '') +
      '<button class="sp-icon-btn icon-tip danger" data-del aria-label="' + (s.status === 'Invited' ? 'Cancel invitation' : 'Delete') + '">' + I.trash + '</button>';
  }
  function staffStatusCell(s) {
    const pill = '<span class="pill ' + STAFF_PILL[s.status] + '"><span class="dot"></span>' + s.status + '</span>';
    if (s.status !== 'Invited') return pill;
    const expired = s.expiresAt < Date.now();
    const sub = expired ? '<span class="sp-status-sub expired">Expired</span>' : '<span class="sp-status-sub">Expires ' + staffFmtDate(s.expiresAt) + '</span>';
    return '<div class="sp-status-cell">' + pill + sub + '</div>';
  }
  // Prototype-only: links into the website for the emails and the invitation page.
  function staffInviteToken(s, extra) {
    const payload = Object.assign({ e: s.email, s: staffStoreName(), x: s.expiresAt }, extra || {});
    const json = JSON.stringify(payload);
    return 'demo.' + btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function staffProtoHtml() {
    const live = staffData.find((x) => x.status === 'Invited' && x.expiresAt >= Date.now()) || { email: 'new.hire@example.com', expiresAt: staffExpiresIn(STAFF_INVITE_DAYS) };
    const expired = staffData.find((x) => x.status === 'Invited' && x.expiresAt < Date.now()) || { email: live.email, expiresAt: staffExpiresIn(-1) };
    const active = staffData.find((x) => x.status === 'Active') || { email: 'hello@lavenderlabs.co' };
    const site = '../#/';
    const link = (href, label) => '<a href="' + href + '" target="_blank" rel="noopener">' + label + '</a>';
    return '<div class="sp-proto"><span>Prototype only · registered emails: existing staff, sunba@outlook.com (signed up after the invitation expired) and any @lavenderlabs.co address.</span>' +
      link(site + 'staff-invite-email-preview?token=' + encodeURIComponent(staffInviteToken(live)), 'Invitation email') +
      link(site + 'staff-added-email-preview?email=' + encodeURIComponent(active.email) + '&store=' + encodeURIComponent(staffStoreName()), 'Added-to-store email') +
      link(site + 'accept-invite?token=' + encodeURIComponent(staffInviteToken(live)), 'Invitation page') +
      link(site + 'accept-invite?token=' + encodeURIComponent(staffInviteToken(expired)), 'Expired link') +
      link(site + 'accept-invite?token=' + encodeURIComponent(staffInviteToken(live, { c: 1 })), 'Canceled link') +
      link(site + 'accept-invite?token=' + encodeURIComponent(staffInviteToken(live, { u: 1 })), 'Already has access') +
    '</div>';
  }
  function staffRowsHtml() {
    const list = staffData.filter(staffMatch);
    if (!list.length) return '<tr><td colspan="5"><div class="sp-empty">No data</div></td></tr>';
    return list.map((s) => {
      const roleTxt = s.role.length ? s.role.join(', ') : '- -';
      const name = s.name ? esc(s.name) : '<span class="muted">- -</span>';
      return '<tr data-email="' + esc(s.email) + '">' +
        '<td>' + esc(s.email) + '</td>' +
        '<td class="sp-td-fill"><span class="sp-ellip" title="' + esc(roleTxt) + '">' + esc(roleTxt) + '</span></td>' +
        '<td>' + name + '</td>' +
        '<td>' + staffStatusCell(s) + '</td>' +
        '<td><div class="flex" style="gap:2px">' + staffActions(s) + '</div></td>' +
      '</tr>';
    }).join('');
  }
  function staffChipsHtml() {
    let chips = '';
    if (staffQuery) chips += '<span class="sp-chip">' + staffField + ': ' + esc(staffQuery) + ' <button data-clear-q>' + SP_X + '</button></span>';
    if (staffStatuses.length) chips += '<span class="sp-chip">Status: ' + staffStatuses.join(', ') + ' <button data-clear-s>' + SP_X + '</button></span>';
    return chips;
  }
  function refreshStaff(scope) {
    scope.querySelector('#sp-sbody').innerHTML = staffRowsHtml();
    scope.querySelector('#sp-schips').innerHTML = staffChipsHtml();
    // Total follows the active filters, not the whole staff list.
    const total = scope.querySelector('#sp-stotal'); if (total) total.textContent = 'Total ' + staffData.filter(staffMatch).length + ' records';
    wireStaffRows(scope);
    const cq = scope.querySelector('#sp-schips [data-clear-q]'); if (cq) cq.onclick = () => { staffQuery = ''; scope.querySelector('#sp-staff-q').value = ''; refreshStaff(scope); };
    const cs = scope.querySelector('#sp-schips [data-clear-s]'); if (cs) cs.onclick = () => { staffStatuses = []; if (scope.querySelector('#sp-status-menu')) scope.querySelectorAll('#sp-status-menu input').forEach((x) => { x.checked = false; }); refreshStaff(scope); };
  }
  function wireStaffRows(scope) {
    scope.querySelectorAll('#sp-sbody [data-edit]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); openStaffModal('edit', b.closest('tr').getAttribute('data-email')); });
    scope.querySelectorAll('#sp-sbody [data-del]').forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      const email = b.closest('tr').getAttribute('data-email');
      const s = staffData.find((x) => x.email === email);
      if (s && s.status === 'Invited') cancelInvitation(email); else deleteStaff(email);
    });
    scope.querySelectorAll('#sp-sbody [data-resend]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); resendInvitation(b.closest('tr').getAttribute('data-email')); });
  }
  function renderStaff() {
    paint('<style>' + SP_STYLES + '</style>' +
      '<div class="sp-wrap">' +
        '<div class="sp-head"><div><div class="page-title">Staff</div><div class="sp-sub">Add team members in BestCheckout and manage their access.</div></div>' +
          '<div class="sp-actions"><button class="btn btn-primary" data-add>Add staff</button></div></div>' +
        staffProtoHtml() +
        '<div class="sp-card">' +
          '<div class="sp-filter">' +
            '<div class="sp-search"><select id="sp-field" class="filter-select sp-field-sel" data-ui-match-width><option>Email</option><option>Role</option><option>Name</option></select><input id="sp-staff-q" placeholder="Search"/></div>' +
            '<div class="sp-dd"><button class="sp-dd-btn" id="sp-status-btn">Status' + SP_CARET + '</button><div class="sp-dd-menu" id="sp-status-menu" hidden></div></div>' +
          '</div>' +
          '<div class="sp-chips" id="sp-schips"></div>' +
          '<div class="tbl-wrap"><table class="tbl"><thead><tr><th style="width:220px">Email</th><th class="sp-th-role">Role</th><th style="width:130px">Name</th><th style="width:1%">Status</th><th style="width:124px">Action</th></tr></thead><tbody id="sp-sbody"></tbody></table></div>' +
          '<div class="sp-foot"><span class="muted" id="sp-stotal"></span>' + spPager() + '</div>' +
        '</div>' +
      '</div>', false);
    const scope = root;
    refreshStaff(scope);
    scope.querySelector('[data-add]').onclick = () => openStaffModal('add');
    const fsel = scope.querySelector('#sp-field');
    fsel.addEventListener('change', () => { staffField = fsel.value; if (staffQuery) refreshStaff(scope); });
    const q = scope.querySelector('#sp-staff-q');
    q.value = staffQuery;
    q.addEventListener('input', () => { staffQuery = q.value.trim(); refreshStaff(scope); q.focus(); });
    const sbtn = scope.querySelector('#sp-status-btn'), smenu = scope.querySelector('#sp-status-menu');
    smenu.innerHTML = ALL_STATUSES.map((st) => '<label class="sp-opt"><input type="checkbox" value="' + st + '"' + (staffStatuses.indexOf(st) >= 0 ? ' checked' : '') + '/><span>' + st + '</span></label>').join('');
    sbtn.onclick = (e) => { e.stopPropagation(); smenu.hidden = !smenu.hidden; };
    smenu.querySelectorAll('input').forEach((c) => c.addEventListener('change', () => {
      staffStatuses = Array.from(smenu.querySelectorAll('input:checked')).map((x) => x.value);
      refreshStaff(scope);
    }));
    if (!root.__spMenuClose) {
      root.__spMenuClose = true;
      document.addEventListener('mousedown', (e) => {
        const dd = root.querySelector('.sp-dd');
        const menu = root.querySelector('#sp-status-menu');
        if (menu && dd && !dd.contains(e.target)) menu.hidden = true;
      });
    }
  }
  function openStaffModal(mode, email) {
    const s = email ? staffData.find((x) => x.email === email) : null;
    const isAdd = mode === 'add';
    const title = isAdd ? 'Add staff' : 'Edit staff';
    const emailField = isAdd
      ? '<div class="sp-field"><label class="sp-label">Email</label><div class="sp-input-wrap"><input id="s-email" class="sp-input" maxlength="100" placeholder="Example: name@example.com"/><span class="sp-cnt" id="s-email-cnt">0/100</span></div><div class="sp-err" data-err="s-email"></div></div>'
      : '<div class="sp-field"><label class="sp-label">Email</label><input class="sp-input" disabled value="' + esc(s.email) + '"/></div>';
    const selectedRoles = isAdd ? [] : s.role.slice();
    const roleField = '<div class="sp-field"><label class="sp-label">Role</label>' + roleSelectHtml(selectedRoles) + '<div class="sp-err" data-err="s-role"></div></div>';
    const nameField = '<div class="sp-field"><label class="sp-label">Name</label><div class="sp-input-wrap"><input id="s-name" class="sp-input" maxlength="100" placeholder="Please enter full name. Example: John Smith" value="' + esc(s ? s.name : '') + '"/><span class="sp-cnt" id="s-name-cnt">0/100</span></div><div class="sp-err" data-err="s-name"></div></div>';
    // Add staff has no Status: adding is an invitation. Invited staff show a read-only status.
    let statusField = '';
    if (s && s.status === 'Invited') {
      statusField = '<div class="sp-field"><label class="sp-label">Status</label><div class="sp-readonly">' + staffStatusCell(s) + '</div></div>';
    } else if (s) {
      statusField = '<div class="sp-field"><label class="sp-label">Status</label><div style="display:flex;align-items:center"><label class="sp-radio"><input type="radio" name="s-status" value="Active"' + (s.status === 'Active' ? ' checked' : '') + '/> Active</label><label class="sp-radio"><input type="radio" name="s-status" value="Inactive"' + (s.status !== 'Active' ? ' checked' : '') + '/> Inactive</label></div></div>';
    }
    const body = emailField + roleField + nameField + statusField;
    const ref = modal({
      title, width: 560, okText: isAdd ? 'Add' : 'Update', body,
      onOk: (m, close) => {
        const roles = collectRoles(m);
        setErr(m, 's-role', ''); setErr(m, 's-email', ''); setErr(m, 's-name', '');
        let ok = true;
        let emailVal = s ? s.email : '';
        const nameEl = m.querySelector('#s-name');
        nameEl.classList.remove('err');
        if (isAdd) {
          const emailEl = m.querySelector('#s-email');
          emailEl.classList.remove('err');
          emailVal = emailEl.value.trim();
          if (!emailVal) { setErr(m, 's-email', 'Please enter email'); emailEl.classList.add('err'); ok = false; }
          else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) { setErr(m, 's-email', 'The email you entered is invalid'); emailEl.classList.add('err'); ok = false; }
          else if (staffData.some((x) => x.email.toLowerCase() === emailVal.toLowerCase())) { setErr(m, 's-email', 'Email already exist'); emailEl.classList.add('err'); ok = false; }
        }
        const name = nameEl.value.trim();
        if (!name) { setErr(m, 's-name', 'Please enter name'); nameEl.classList.add('err'); ok = false; }
        if (!roles.length) { setErr(m, 's-role', 'Please select role'); ok = false; }
        if (!ok) return;
        if (isAdd) {
          // Same toast either way, for brevity; the row's status (Active / Invited) shows whether the email had an account.
          const registered = staffHasAccount(emailVal);
          staffData.unshift(registered
            ? { email: emailVal, role: roles, name, status: 'Active' }
            : { email: emailVal, role: roles, name, status: 'Invited', expiresAt: staffExpiresIn(STAFF_INVITE_DAYS) });
          toast('Staff added. We sent an email to ' + emailVal + '.');
        } else {
          s.role = roles; s.name = name;
          // Active <-> Inactive only changes access; no email. Invited status can't be edited here.
          if (s.status !== 'Invited') s.status = (m.querySelector('input[name="s-status"]:checked') || { value: s.status }).value;
          toast('Update staff successfully');
        }
        close(); renderStaff();
      },
    });
    wireRoleSelect(ref.m);
    if (ref.m.querySelector('#s-email-cnt')) wireCounter(ref.m, 's-email');
    wireCounter(ref.m, 's-name');
  }
  function resendInvitation(email) {
    const s = staffData.find((x) => x.email === email);
    if (!s) return;
    if (staffHasAccount(email)) {
      // The email now has a BestCheckout account: grant access and send the added-to-store email instead.
      s.status = 'Active';
      delete s.expiresAt;
      toast(email + ' already has a BestCheckout account and now has access.');
      renderStaff();
      return;
    }
    s.expiresAt = staffExpiresIn(STAFF_INVITE_DAYS);
    toast('Invitation sent to ' + email);
    renderStaff();
  }
  function cancelInvitation(email) {
    const ref = modal({
      title: 'Cancel invitation?', width: 460, okText: 'Cancel invitation', danger: true,
      body: '<div class="muted" style="font-size:13.5px;line-height:1.6">' + esc(email) + ' won\'t be able to use this invitation to join ' + esc(staffStoreName()) + '.</div>',
      onOk: (m, close) => { close(); staffData = staffData.filter((x) => x.email !== email); toast('Invitation canceled'); renderStaff(); },
    });
    const keep = ref.m.querySelector('[data-cancel]');
    if (keep) keep.textContent = 'Keep invitation';
  }
  function deleteStaff(email) {
    confirm({
      title: 'Confirm to delete?', okText: 'Confirm', danger: true,
      content: 'Once deleted, the data cannot be retrieved. Please confirm before proceeding!',
      onOk: () => { staffData = staffData.filter((x) => x.email !== email); toast('Deleted successfully'); renderStaff(); },
    });
  }

  // ===========================================================================
  // V1.139 Self-service · DOMAINS  (Settings → Domains)
  //   System (free) domain is auto-connected at provisioning and not deletable.
  //   Custom domains: 3-step Add wizard (input → configure DNS → bound) with
  //   automatic DNS detection + automatic SSL (issue & auto-renew). State machine
  //   per PRD §6.2: pending_verification → ssl_pending → connected (dns_error /
  //   ssl_failed are the failure branches). Mock data is module-scoped and now
  //   carries one domain in EVERY status (connected / redirecting / redirectable /
  //   pending_verification / dns_error / ssl_pending / ssl_failed / system) so a dev
  //   can see each state → available-action mapping at a glance (PRD §6.3).
  // ===========================================================================
  let domainsData = [
    { domain: 'www.nutrofuels.com',         type: 'custom', primary: true,  status: 'connected',            redirectTo: null },
    { domain: 'nutrofuels.com',             type: 'custom', primary: false, status: 'connected',            redirectTo: 'www.nutrofuels.com' },
    { domain: 'nutrofuels.shop',            type: 'custom', primary: false, status: 'connected',            redirectTo: null },
    { domain: 'shop.nutrofuels.io',         type: 'custom', primary: false, status: 'pending_verification', redirectTo: null },
    { domain: 'go.nutrofuels.io',           type: 'custom', primary: false, status: 'dns_error',            redirectTo: null },
    { domain: 'checkout.nutrofuels.io',     type: 'custom', primary: false, status: 'ssl_pending',          redirectTo: null },
    { domain: 'promo.nutrofuels.io',        type: 'custom', primary: false, status: 'ssl_failed',           redirectTo: null },
    { domain: 'nutrofuels.stores.bestshopio.com', type: 'system', primary: false, status: 'connected',      redirectTo: null },
  ];
  // BestCheckout has one buyer-facing checkout address per Shopify store. It is
  // deliberately separate from the storefront's primary / redirect domains.
  const shopifyDomain = D.shopifyConnection || {
    storeName: 'Lavender Labs',
    myshopifyDomain: 'lavender-labs.myshopify.com',
    primaryDomain: 'lavenderlabs.co',
    primaryDomainSyncedAt: 'Just now',
  };
  let checkoutDomain = {
    platform: 'lavender-labs.stores.bestcheckout.com/checkout',
    custom: 'checkout.' + shopifyDomain.primaryDomain,
    status: 'not_connected',
    provider: '',
    verificationMode: '',
    verificationAttempt: 0,
    isChecking: false,
  };
  let domainStep = null;   // null = list · 'add' = configure DNS · 'bound' = success (set by show())
  let pendingDomain = '';  // domain being added through the wizard
  let domainVerifyFailed = false; // wizard: first "Verify now" shows the DNS-not-detected state, retry succeeds

  const DOMAIN_BADGE = {
    connected:            { cls: 'pill-green',  label: 'Connected' },
    not_connected:        { cls: 'pill-gray',   label: 'Not connected' },
    provisioning:         { cls: 'pill-blue',   label: 'Setting up' },
    pending_verification: { cls: 'pill-orange', label: 'Pending verification' },
    dns_error:            { cls: 'pill-red',    label: 'DNS error' },
    ssl_pending:          { cls: 'pill-blue',   label: 'SSL pending' },
    ssl_failed:           { cls: 'pill-red',    label: 'SSL failed' },
  };
  const PLATFORM_IP = '76.223.54.18';
  const PLATFORM_CNAME = 'connect.bestcheckout.com';
  const DNS_PROVIDER_META = {
    GoDaddy: {
      color: '#00a4a6',
      ink: '#111111',
      host: 'sso.godaddy.com',
      loginTitle: 'Sign in to GoDaddy',
      button: 'Sign in',
    },
    Cloudflare: {
      color: '#f6821f',
      ink: '#1d1f20',
      host: 'dash.cloudflare.com',
      loginTitle: 'Log in to Cloudflare',
      button: 'Log in',
    },
    Namecheap: {
      color: '#de3723',
      ink: '#1a1a1a',
      host: 'ap.www.namecheap.com',
      loginTitle: 'Sign in to Namecheap',
      button: 'Sign in',
    },
  };
  let dnsProviderLoggedIn = {};

  const DOMAIN_STYLES = `
  .dom-wrap { width: 100%; max-width: none; margin: 0; }
  .dom-list { border: 1px solid var(--hair); border-radius: 12px; overflow: hidden; background: #fff; }
  .dom-row { display: flex; align-items: center; gap: 14px; padding: 16px 18px; border-bottom: 1px solid var(--hair); }
  .dom-row:last-child { border-bottom: none; }
  .dom-ico { width: 36px; height: 36px; border-radius: 8px; background: #eef2ff; color: var(--brand); display: grid; place-items: center; flex: none; }
  .dom-info { flex: 1; min-width: 0; }
  .dom-name { font-weight: 600; font-size: 14px; color: var(--ink); }
  .dom-meta { color: var(--ink-muted); font-size: 12.5px; margin-top: 3px; }
  .dom-meta a { color: var(--brand); cursor: pointer; }
  .dom-actions { display: flex; align-items: center; gap: 14px; flex: none; }
  .dom-link { color: var(--ink-muted); font-size: 13px; font-weight: 500; cursor: pointer; background: none; border: 0; }
  .dom-link:hover { color: var(--ink); }
  .dom-link.danger { color: var(--err); }
  /* add-domain wizard */
  .dstep { display: flex; align-items: center; gap: 10px; margin: 4px 0 24px; font-size: 13px; color: var(--ink-muted); }
  .dstep .sp { display: flex; align-items: center; gap: 8px; }
  .dstep .sn { width: 22px; height: 22px; border-radius: 50%; background: var(--panel); color: var(--ink-muted); display: grid; place-items: center; font-size: 12px; font-weight: 700; }
  .dstep .sp.on .sn { background: var(--brand); color: #fff; }
  .dstep .sp.on { color: var(--ink); font-weight: 600; }
  .dstep .sp.ok .sn { background: #2bb673; color: #fff; }
  .dstep .ln { width: 30px; height: 1px; background: var(--hair); }
  .dns-tbl { border: 1px solid var(--hair); border-radius: 8px; overflow: hidden; }
  .dns-tr { display: grid; grid-template-columns: 96px 90px 1fr 86px; align-items: center; border-bottom: 1px solid var(--hair); }
  .dns-tr:last-child { border-bottom: none; }
  .dns-th { background: var(--panel); font-size: 11px; font-weight: 700; color: var(--ink-muted); text-transform: uppercase; letter-spacing: .4px; }
  .dns-cell { padding: 11px 14px; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .dns-mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  .dns-copy { font-size: 12px; font-weight: 600; color: var(--brand); border: 1px solid var(--ctl); background: #fff; border-radius: 6px; padding: 5px 10px; cursor: pointer; }
  .ssl-pill { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ink-muted); margin-top: 16px; }
  .ssl-spin { width: 13px; height: 13px; border: 2px solid var(--brand); border-top-color: transparent; border-radius: 50%; animation: dsp .7s linear infinite; }
  @keyframes dsp { to { transform: rotate(360deg); } }
  .dns-fail { display: flex; align-items: flex-start; gap: 10px; margin-top: 16px; padding: 12px 14px; border-radius: 8px; background: #fdecea; color: #b3261e; font-size: 13px; line-height: 1.5; }
  .dns-fail svg { width: 16px; height: 16px; flex: none; margin-top: 1px; }
  .dbound { text-align: center; padding: 30px 20px 12px; }
  .dbound .ck { width: 60px; height: 60px; border-radius: 50%; background: #e7f7ee; color: #2bb673; display: grid; place-items: center; margin: 0 auto 16px; }
  .dbinding { min-height: 190px; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .dbinding .ssl-spin { width: 34px; height: 34px; border-width: 3px; margin: 0 auto 18px; }
  /* modal form fields (Connect domain) — same look as the Roles/Staff modal inputs */
  .sp-field { margin-bottom: 16px; }
  .sp-label { display: block; margin-bottom: 7px; font-size: 13.5px; font-weight: 600; color: #2f3542; }
  .sp-input-wrap { position: relative; }
  .sp-input { width: 100%; height: 42px; padding: 0 14px; border: 1px solid var(--ctl); border-radius: 6px; font-size: 14px; color: var(--ink); box-sizing: border-box; outline: none; background: #fff; }
  .sp-input::placeholder { color: var(--ink-muted); }
  .sp-input:focus { border-color: var(--brand); box-shadow: 0 0 0 2px rgb(0 102 230 / 8%); }
  .sp-input.err { border-color: var(--err); }
  .sp-err { margin-top: 6px; color: var(--err); font-size: 13px; }
  .sp-err:empty { display: none; }
  @media (max-width: 720px) { .dns-tr { grid-template-columns: 1fr; } .dns-th { display: none; } .dns-cell { border-bottom: 1px solid var(--hair); } .dom-row { flex-wrap: wrap; } }
  `;

  function domainMetaLine(d) {
    if (d.type === 'system') return 'Free store domain · always available';
    if (d.primary) return 'Primary domain';
    if (d.status === 'connected') {
      return d.redirectTo
        ? 'Redirects to ' + esc(d.redirectTo) + ' · <a data-primary="' + esc(d.domain) + '">Set as primary</a>'
        : '<a data-primary="' + esc(d.domain) + '">Set as primary</a> · <a data-redirect="' + esc(d.domain) + '">Redirect</a>';
    }
    if (d.status === 'pending_verification' || d.status === 'dns_error') {
      const msg = d.status === 'dns_error' ? 'DNS records not detected yet' : 'Waiting for DNS records';
      return msg + ' · <a data-verify="' + esc(d.domain) + '">Verify now</a> · <a data-guide="' + esc(d.domain) + '">View guide</a>';
    }
    if (d.status === 'ssl_pending') return 'DNS verified · issuing SSL certificate…';
    if (d.status === 'ssl_failed') return 'SSL issuance failed · <a data-verify="' + esc(d.domain) + '">Retry</a>';
    return '';
  }
  function domainRowHtml(d) {
    const badge = DOMAIN_BADGE[d.status] || { cls: 'pill-gray', label: d.status };
    const sslSuffix = (d.primary && d.status === 'connected') ? ' · SSL active' : '';
    // Primary + system domains are not deletable — you must set another domain as primary first (PRD §6.3).
    const del = (d.type === 'system' || d.primary) ? '' : '<button class="dom-link danger" data-del="' + esc(d.domain) + '">Delete</button>';
    return '<div class="dom-row">' +
        '<div class="dom-ico">' + I.globe + '</div>' +
        '<div class="dom-info"><div class="dom-name">' + esc(d.domain) + '</div>' +
          '<div class="dom-meta">' + domainMetaLine(d) + '</div></div>' +
        '<div class="dom-actions"><span class="pill ' + badge.cls + '"><span class="dot"></span>' + badge.label + sslSuffix + '</span>' + del + '</div>' +
      '</div>';
  }
  function renderCheckoutDomainExperience() {
    const customBadge = DOMAIN_BADGE[checkoutDomain.status] || DOMAIN_BADGE.not_connected;
    const flowMode = checkoutDomain.verificationMode || (checkoutDomain.provider === 'Manual DNS' ? 'manual' : 'automatic');
    const setupCopy = checkoutDomain.status === 'connected'
      ? 'Your branded address is active and SSL is managed automatically.'
      : checkoutDomain.status === 'pending_verification'
        ? 'DNS is being prepared. Your default checkout address stays available while BestCheckout verifies the record.'
        : checkoutDomain.status === 'dns_error'
          ? 'BestCheckout could not confirm the DNS record yet. Retry the DNS step when you are ready.'
          : checkoutDomain.status === 'ssl_pending'
            ? 'DNS is verified. BestCheckout is issuing SSL for your branded checkout address.'
            : checkoutDomain.status === 'ssl_failed'
              ? 'DNS is verified, but SSL could not be issued yet. Retry SSL to start issuance again.'
              : 'Connect a supported provider to create the DNS record automatically, or add one CNAME yourself.';
    const statusProgress = checkoutDomain.status === 'pending_verification'
      ? '<div class="domain-progress"><span class="ssl-spin"></span><div><strong>' + (flowMode === 'automatic' ? 'Checking public DNS record' : 'Waiting for DNS records') + '</strong><br/>' + (flowMode === 'automatic' ? esc(checkoutDomain.provider || 'Your DNS provider') + ' already wrote the CNAME. BestCheckout is confirming it for ' + esc(checkoutDomain.custom) + '.' : 'Add the CNAME record, then return here to verify the connection.') + '</div><div class="domain-progress-actions">' + (flowMode === 'manual' ? '<button class="btn btn-primary" data-resume-domain>Verify now</button>' : '<button class="btn btn-primary" data-resume-domain>Continue verification</button>') + '</div></div>'
      : checkoutDomain.status === 'dns_error'
        ? '<div class="domain-progress is-error"><span>' + I.info + '</span><div><strong>DNS record not found</strong><br/>We could not find this DNS record yet. Check the record details, then verify again.</div><div class="domain-progress-actions"><button class="btn btn-primary" data-resume-domain>Retry DNS</button></div></div>'
        : checkoutDomain.status === 'ssl_pending'
          ? '<div class="domain-progress"><span class="ssl-spin"></span><div><strong>SSL certificate is being issued</strong><br/>DNS is verified. BestCheckout is securing ' + esc(checkoutDomain.custom) + ' now.</div></div>'
          : checkoutDomain.status === 'ssl_failed'
            ? '<div class="domain-progress is-error"><span>' + I.info + '</span><div><strong>DNS verified, SSL needs attention</strong><br/>The DNS record is resolving, but SSL could not be issued yet. Retry to start SSL issuance again.</div><div class="domain-progress-actions"><button class="btn btn-primary" data-resume-domain>Retry SSL</button></div></div>'
            : '';
    let setupPath = checkoutDomain.status === 'connected'
      ? ''
      : checkoutDomain.status !== 'not_connected'
        ? statusProgress
        : '<div class="domain-path-grid">' +
            '<article class="domain-path domain-path-primary"><div class="domain-path-head"><span class="domain-path-icon">' + I.globe + '</span><div><strong>Automatic setup</strong><small>Recommended · no DNS record to copy</small></div><span class="domain-recommended">Recommended</span></div><p>Authorize your DNS provider once. BestCheckout writes this checkout CNAME, then provisions SSL.</p><div class="domain-provider-list"><span>GoDaddy</span><span>Cloudflare</span><span>Namecheap</span></div><button class="btn btn-primary" type="button" data-open-auto-domain>Connect DNS provider</button></article>' +
            '<article class="domain-path"><div class="domain-path-head"><span class="domain-path-icon domain-path-icon-muted">' + I.info + '</span><div><strong>Manual setup</strong><small>Add one CNAME record</small></div></div><p>Add one CNAME record yourself. BestCheckout verifies it and provisions SSL once the record is found.</p><button class="btn btn-gray" data-open-manual-domain>Show CNAME record</button></article>' +
          '</div>';
    const sslAssurance = '<style>.domain-ssl-assurance{display:flex;align-items:flex-start;gap:10px;margin-top:16px;padding:13px 14px;border:1px solid #dce5f5;border-radius:8px;background:#f7f9fc;color:var(--ink-body)}.domain-ssl-assurance>span{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#e8f6ee;color:#16875b;flex:none}.domain-ssl-assurance svg{width:14px;height:14px}.domain-ssl-assurance strong{display:block;color:var(--ink);font-size:13px;line-height:1.4}.domain-ssl-assurance p{margin:3px 0 0;color:var(--ink-muted);font-size:12.5px;line-height:1.5}</style><aside class="domain-ssl-assurance"><span>' + I.check + '</span><div><strong>SSL is automatic</strong><p>BestCheckout automatically issues and renews the SSL certificate for every checkout domain. You never need to manage a certificate or server.</p></div></aside>';
    setupPath += sslAssurance;
    paint(
      '<style>' + DOMAIN_STYLES +
        '.domain-stack{display:flex;flex-direction:column;gap:16px}.domain-stack>.flex:first-child{margin-bottom:0}.domain-card{border:1px solid var(--hair);border-radius:12px;background:#fff;padding:20px}.domain-card-top{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.domain-card-main{display:flex;gap:12px;min-width:0;flex:1}.domain-card-actions{display:flex;align-items:center;gap:8px;flex:none;white-space:nowrap}.domain-card-actions .pill,.domain-card-actions .btn{flex:none;white-space:nowrap}.domain-card-icon{width:40px;height:40px;border-radius:10px;background:#eef3ff;color:var(--brand);display:grid;place-items:center;flex:none}.domain-card-icon.is-default{background:#edf8f2;color:#16875b}.domain-eyebrow{font-size:12px;font-weight:650;color:var(--ink-muted);margin-bottom:5px}.domain-address{font-size:16px;line-height:1.4;font-weight:650;color:var(--ink);overflow-wrap:anywhere}.domain-note{font-size:12.5px;line-height:1.55;color:var(--ink-muted);margin-top:5px}.domain-scope-note{font-size:12px;line-height:1.5;color:var(--ink-muted);margin-top:6px}.domain-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:18px;padding-top:15px;border-top:1px solid var(--hair)}.domain-fact small{display:block;color:var(--ink-muted);font-size:11px;margin-bottom:4px}.domain-fact strong{display:block;color:var(--ink-body);font-size:13px;font-weight:600;line-height:1.45;overflow-wrap:anywhere}.domain-path-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:18px}.domain-path{position:relative;display:flex;min-height:222px;flex-direction:column;border:1px solid var(--hair);border-radius:10px;padding:16px;background:#fff}.domain-path-primary{border-color:#b9d2ff;background:#fbfdff}.domain-path-head{display:flex;align-items:flex-start;gap:10px}.domain-path-icon{width:32px;height:32px;display:grid;place-items:center;border-radius:8px;background:#eaf2ff;color:var(--brand);flex:none}.domain-path-icon-muted{background:#f2f4f7;color:var(--ink-muted)}.domain-path-head strong{display:block;color:var(--ink);font-size:14px;line-height:1.35}.domain-path-head small{display:block;color:var(--ink-muted);font-size:12px;margin-top:2px;line-height:1.4}.domain-recommended{margin-left:auto;border-radius:999px;background:#eaf2ff;color:var(--brand);font-size:10.5px;font-weight:650;padding:3px 7px;white-space:nowrap}.domain-path p{color:var(--ink-muted);font-size:12.5px;line-height:1.55;margin:13px 0}.domain-path .btn{margin-top:auto;align-self:flex-start}.domain-provider-list{display:flex;flex-wrap:wrap;gap:6px;margin:-2px 0 14px}.domain-provider-list span{border:1px solid #dce5f5;border-radius:5px;background:#fff;color:var(--ink-body);font-size:11.5px;font-weight:600;padding:4px 7px}.domain-progress{display:flex;align-items:flex-start;gap:10px;margin-top:18px;padding:13px;border:1px solid #c9d9f7;border-radius:8px;background:#f7faff;color:var(--ink-body);font-size:12.5px;line-height:1.55}.domain-progress.is-error{align-items:center;border-color:#fecaca;background:#fff7f7;color:#a13b2b}.domain-progress>span{color:var(--brand);display:inline-flex;flex:none}.domain-progress.is-error>span{color:#b42318}.domain-progress .ssl-spin{margin-top:3px}.domain-progress-actions{display:flex;align-items:center;gap:8px;margin-left:auto;flex:none;white-space:nowrap}.domain-progress-actions .btn{flex:none;white-space:nowrap}@media(max-width:760px){.domain-card-top{flex-direction:column}.domain-card-actions{width:100%;justify-content:flex-end}.domain-facts,.domain-path-grid{grid-template-columns:1fr}.domain-progress{flex-wrap:wrap}.domain-progress-actions{margin-left:0;width:100%;justify-content:flex-end}}' +
        '</style><div class="dom-wrap domain-stack">' +
        pageHead('Checkout domain', 'Every connected Shopify store receives a secure BestCheckout checkout address. Add your own branded subdomain whenever you are ready.') +
        '<div style="display:flex;align-items:flex-start;gap:11px;margin:0 0 -4px"><span class="domain-card-icon" style="width:32px;height:32px;border-radius:8px">' + I.globe + '</span><div><div style="font-size:14px;font-weight:650;line-height:1.35;color:var(--ink)">Checkout domains</div><div style="margin-top:2px;font-size:12.5px;line-height:1.5;color:var(--ink-muted)">Used on the buyer payment flow. SSL is managed automatically.</div></div></div>' +
        '<section class="domain-card"><div class="domain-card-top"><div class="domain-card-main"><span class="domain-card-icon is-default">' + I.check + '</span><div><div class="domain-eyebrow">Default checkout address</div><div class="domain-address">' + esc(checkoutDomain.platform) + '</div><div class="domain-note">Created automatically when you connect Shopify. Use it immediately for previews and buyer traffic while your branded domain is being prepared.</div></div></div><div class="domain-card-actions"><span class="pill pill-green"><span class="dot"></span>Active · SSL managed</span><button class="btn btn-gray" data-copy-default-domain>Copy</button></div></div><div class="domain-facts"><div class="domain-fact"><small>Used on</small><strong>Checkout · Upsell · Downsell · Thank you</strong></div><div class="domain-fact"><small>SSL</small><strong>Enabled and renewed automatically</strong></div><div class="domain-fact"><small>Fallback</small><strong>Always available if a branded domain is not ready</strong></div></div></section>' +
        '<section class="domain-card"><div class="domain-card-top"><div class="domain-card-main"><span class="domain-card-icon">' + I.globe + '</span><div><div class="domain-eyebrow">Recommended branded checkout address</div><div class="domain-address">' + esc(checkoutDomain.custom) + '</div><div class="domain-note">' + esc(setupCopy) + '</div><div class="domain-scope-note">Your Shopify storefront domain stays unchanged. This only sets the address BestCheckout uses for checkout.</div></div></div><div class="domain-card-actions"><span class="pill ' + customBadge.cls + '"><span class="dot"></span>' + customBadge.label + (checkoutDomain.status === 'connected' ? ' · SSL active' : '') + '</span><button class="btn btn-gray" data-edit-custom-domain>Edit subdomain</button></div></div>' + setupPath + '</section>' +
      '</div>',
      false
    );
    root.querySelector('[data-copy-default-domain]').onclick = () => copyCheckoutDomain(checkoutDomain.platform);
    root.querySelectorAll('[data-edit-custom-domain]').forEach((el) => el.onclick = openSuggestedDomainModal);
    const auto = root.querySelector('[data-open-auto-domain]'); if (auto) auto.onclick = openDnsProviderModal;
    const manual = root.querySelector('[data-open-manual-domain]'); if (manual) manual.onclick = () => openCheckoutDomainFlow('manual');
    root.querySelectorAll('[data-resume-domain]').forEach((el) => el.onclick = () => openCheckoutDomainFlow(flowMode));
  }

  function renderEmailSendingDomains() {
    const n = D.notifications, sender = n.sender, profile = sender.profile;
    const active = nfActiveDomain();
    const senderAddressFor = (d) => (d.default ? sender.platformLocalPart : profile.localPart) + '@' + d.domain;
    const emailStyles = '<style>' + DOMAIN_STYLES + '.email-sending-shell{display:flex;flex-direction:column;gap:16px}.email-sending-intro{display:flex;gap:10px;align-items:flex-start;padding:13px 14px;border:1px solid #dce5f5;border-radius:9px;background:#f7f9fc;color:var(--ink-body);font-size:12.5px;line-height:1.55}.email-sending-intro svg{width:17px;height:17px;flex:none;color:var(--brand);margin-top:1px}.email-sending-list{display:flex;flex-direction:column;gap:12px}.email-sending-card{border:1px solid var(--hair);border-radius:12px;background:#fff;overflow:hidden}.email-sending-card.is-active{border-color:#b9d2ff}.email-sending-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:18px 20px}.email-sending-card-main{display:flex;gap:12px;min-width:0}.email-sending-icon{display:grid;place-items:center;width:38px;height:38px;border-radius:10px;background:#eef3ff;color:var(--brand);flex:none}.email-sending-icon.is-active{background:#e9f8ef;color:#16875b}.email-sending-eyebrow{font-size:11.5px;font-weight:650;color:var(--ink-muted);margin-bottom:4px}.email-sending-domain{font-size:16px;line-height:1.4;font-weight:650;color:var(--ink);overflow-wrap:anywhere}.email-sending-note{font-size:12.5px;line-height:1.5;color:var(--ink-muted);margin-top:4px}.email-sending-status{flex:none}.email-sending-facts{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;padding:14px 20px 16px;border-top:1px solid var(--hair);background:#fbfcfe}.email-sending-fact small{display:block;font-size:11px;color:var(--ink-muted);margin-bottom:4px}.email-sending-fact strong{display:block;font-size:13px;line-height:1.45;color:var(--ink-body);font-weight:600;overflow-wrap:anywhere}.email-sending-dns{padding:0 20px 18px}.email-sending-dns-copy{margin:13px 0 12px;font-size:12.5px;line-height:1.5;color:var(--ink-muted)}.email-sending-dns-copy strong{color:var(--ink-body)}.email-sending-actions{display:flex;justify-content:flex-end;gap:8px;padding:0 20px 18px}@media(max-width:720px){.email-sending-card-head{flex-direction:column}.email-sending-facts{grid-template-columns:1fr}.email-sending-actions{justify-content:flex-start;flex-wrap:wrap}.email-sending-dns{padding-left:12px;padding-right:12px}.email-sending-dns .dns-tr{grid-template-columns:1fr}.email-sending-dns .dns-th{display:none}}</style>';
    const domainCard = (d) => {
      const isActive = active && active.id === d.id;
      const isPending = !d.default && d.status === 'pending';
      const isVerified = !d.default && d.status === 'verified';
      const badge = isActive ? '<span class="pill pill-green"><span class="dot"></span>Active sender</span>' : d.default ? '<span class="pill pill-gray"><span class="dot"></span>Platform default</span>' : isVerified ? '<span class="pill pill-green"><span class="dot"></span>Verified</span>' : '<span class="pill pill-orange"><span class="dot"></span>Waiting for DNS</span>';
      const note = isActive ? 'Used for transactional email now.' : d.default ? 'Ready to use at any time as the store fallback sender.' : isVerified ? 'Ready to use as the active sender domain.' : 'Add the verification records before this domain can become active.';
      const records = isPending && (d.records || []).length ? '<div class="email-sending-dns"><div class="email-sending-dns-copy"><strong>Verification records</strong> · Add these at your DNS provider. If BestShopio manages this DNS zone, the records are added automatically.</div><div class="dns-tbl"><div class="dns-tr dns-th"><div class="dns-cell">Type</div><div class="dns-cell">Name</div><div class="dns-cell">Value</div><div class="dns-cell"></div></div>' + (d.records || []).map((r) => '<div class="dns-tr"><div class="dns-cell dns-mono">' + esc(r.type) + '</div><div class="dns-cell dns-mono">' + esc(r.host) + '</div><div class="dns-cell dns-mono">' + esc(r.value) + '</div><div class="dns-cell"><button class="dns-copy" data-copy-email-dns="' + esc(r.type + ' ' + r.host + ' ' + r.value) + '">Copy</button></div></div>').join('') + '</div></div>' : '';
      const actions = isPending ? '<button class="btn btn-default" data-check-email-domain="' + esc(d.id) + '">Check verification</button><button class="btn btn-default" data-remove-email-domain="' + esc(d.id) + '">Remove</button>' : !isActive ? '<button class="btn btn-default" data-use-email-domain="' + esc(d.id) + '">Use as active</button>' + (d.default ? '' : '<button class="btn btn-default" data-remove-email-domain="' + esc(d.id) + '">Remove</button>') : '';
      return '<section class="email-sending-card' + (isActive ? ' is-active' : '') + '"><div class="email-sending-card-head"><div class="email-sending-card-main"><span class="email-sending-icon' + (isActive ? ' is-active' : '') + '">' + (isActive ? I.check : I.globe) + '</span><div><div class="email-sending-eyebrow">' + (d.default ? 'Default sender domain' : 'Branded sender domain') + '</div><div class="email-sending-domain">' + esc(d.domain) + '</div><div class="email-sending-note">' + note + '</div></div></div><div class="email-sending-status">' + badge + '</div></div><div class="email-sending-facts"><div class="email-sending-fact"><small>Sender address</small><strong>' + esc(senderAddressFor(d)) + '</strong></div><div class="email-sending-fact"><small>Applies to</small><strong>All transactional emails</strong></div><div class="email-sending-fact"><small>DNS</small><strong>' + (d.default ? 'Platform managed' : d.dnsManagedByBestShopio ? 'Managed by BestShopio' : 'Managed externally') + '</strong></div></div>' + records + (actions ? '<div class="email-sending-actions">' + actions + '</div>' : '') + '</section>';
    };
    paint(emailStyles + '<div class="dom-wrap email-sending-shell"><div class="flex items-center justify-between mb-4" style="gap:12px"><div class="flex items-center gap-3"><button class="back-btn" data-email-domain-back title="Back">' + I.chevL + '</button><div><div class="page-title" style="font-size:20px">Email sending</div><div class="muted" style="font-size:13px;margin-top:2px">Choose the sender domain for transactional emails. It is separate from your storefront and checkout addresses.</div></div></div><button class="btn btn-primary" data-add-email-domain>Add sending domain</button></div><div class="email-sending-intro">' + I.info + '<div>One sender identity is shared by this store’s transactional emails. The default sender remains available while a branded domain is waiting for verification.</div></div><div class="email-sending-list">' + sender.domains.slice().sort((a, b) => Number(!a.default) - Number(!b.default)).map(domainCard).join('') + '</div></div>', false);
    root.querySelector('[data-email-domain-back]').onclick = () => { location.hash = '#/settings/notifications/sender'; };
    root.querySelector('[data-add-email-domain]').onclick = openEmailSendingDomainModal;
    root.querySelectorAll('[data-copy-email-dns]').forEach((el) => el.onclick = () => { try { navigator.clipboard.writeText(el.getAttribute('data-copy-email-dns')); } catch (e) {} toast('DNS record copied'); });
    root.querySelectorAll('[data-check-email-domain]').forEach((el) => el.onclick = () => { const d = sender.domains.find((x) => x.id === el.getAttribute('data-check-email-domain')); if (!d || d.status !== 'pending') return; d.status = 'verified'; toast('Domain verification updated'); renderEmailSendingDomains(); });
    root.querySelectorAll('[data-use-email-domain]').forEach((el) => el.onclick = () => { const d = sender.domains.find((x) => x.id === el.getAttribute('data-use-email-domain')); if (!d || (!d.default && d.status !== 'verified')) return; sender.activeDomainId = d.id; toast('Active sender domain updated'); renderEmailSendingDomains(); });
    root.querySelectorAll('[data-remove-email-domain]').forEach((el) => el.onclick = () => { const d = sender.domains.find((x) => x.id === el.getAttribute('data-remove-email-domain')); if (!d || d.default) return; if (sender.activeDomainId === d.id) return toast('Choose another active sender domain before removing this one'); modal({ title: 'Remove sending domain?', width: 460, okText: 'Remove domain', body: '<div class="muted" style="font-size:13px;line-height:1.6">The verification for <b>' + esc(d.domain) + '</b> will be deleted. You can add this domain again later if needed.</div>', onOk: (m, close) => { sender.domains = sender.domains.filter((x) => x.id !== d.id); close(); toast('Sending domain removed'); renderEmailSendingDomains(); } }); });
  }

  function openEmailSendingDomainModal(afterAdd) {
    const sender = D.notifications.sender;
    const tx = (text) => window.I18N && typeof window.I18N.t === 'function' ? window.I18N.t(text) : text;
    modal({
      title: 'Add branded sending domain',
      width: 520,
      okText: 'Add domain',
      body: '<div class="muted mb-4" style="font-size:13px;line-height:1.6">' + tx('Use a subdomain such as <b>mail.yourdomain.com</b>. We will show the verification records after you add it.') + '</div><label class="nf-label" for="email-sending-domain-input">Sending domain</label><input class="input" id="email-sending-domain-input" placeholder="mail.yourdomain.com" style="width:100%" />',
      onOk: (m, close) => {
        const domain = ((m.querySelector('#email-sending-domain-input') || {}).value || '')
          .trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
        if (!validDomain(domain)) return toast('Enter a valid domain');
        if (sender.domains.some((d) => d.domain === domain)) return toast('This sending domain is already added');
        if (sender.domains.some((d) => !d.default)) return toast('You can add one branded sending domain per store');
        const verificationId = 'brv_' + Date.now().toString(36);
        const token = verificationId.slice(4);
        sender.emailDnsGuideOpen = false;
        sender.domains.push({
          id: 'domain-' + Date.now(),
          domain: domain,
          verificationId: verificationId,
          status: 'pending',
          verificationAttempt: 0,
          dnsManagedByBestShopio: false,
          records: [
            { type: 'CNAME', host: 'br.' + token + '._domainkey', value: 'br.' + token + '.dkim.sender-validation.net' },
            { type: 'TXT', host: '_sender-verification', value: 'sender-verification=' + verificationId },
          ],
        });
        close();
        toast('Verification records are ready');
        (typeof afterAdd === 'function' ? afterAdd : renderEmailSendingDomains)();
      },
    });
  }

  function openEmailDnsProviderModal(domainId) {
    const sender = D.notifications.sender;
    const domain = sender.domains.find((d) => d.id === domainId && !d.default);
    if (!domain) return;
    const option = (name, checked) => '<label class="email-dns-provider-option"><input type="radio" name="email-dns-provider" value="' + name + '"' + (checked ? ' checked' : '') + ' /><span class="email-dns-provider-radio"></span><span><strong>' + name + '</strong><small>Adds only the email verification records for ' + esc(domain.domain) + '.</small></span></label>';
    modal({
      title: 'Connect a DNS provider',
      width: 540,
      okText: 'Connect',
      body: '<style>.email-dns-provider-intro{margin:0 0 14px;color:var(--ink-muted);font-size:13px;line-height:1.55}.email-dns-provider-option{display:flex;align-items:flex-start;gap:10px;margin-top:8px;padding:12px;border:1px solid var(--hair);border-radius:9px;cursor:pointer}.email-dns-provider-option:hover{border-color:#a8c7ff;background:#fbfdff}.email-dns-provider-option input{position:absolute;opacity:0}.email-dns-provider-radio{width:16px;height:16px;flex:none;margin-top:2px;border:1px solid #aeb8c8;border-radius:50%}.email-dns-provider-option input:checked + .email-dns-provider-radio{border:5px solid var(--brand)}.email-dns-provider-option strong{display:block;color:var(--ink);font-size:13.5px}.email-dns-provider-option small{display:block;margin-top:3px;color:var(--ink-muted);font-size:12px;line-height:1.45}</style><p class="email-dns-provider-intro">Choose the provider that manages DNS for <b>' + esc(domain.domain) + '</b>. BestCheckout will add the email verification records after you authorize it.</p>' + option('GoDaddy', true) + option('Cloudflare') + option('Namecheap'),
      onOk: (m, close) => {
        const selected = m.querySelector('input[name="email-dns-provider"]:checked');
        domain.dnsManagedByBestShopio = true;
        domain.dnsProvider = selected ? selected.value : 'GoDaddy';
        close();
        toast('DNS provider connected');
        renderNotifSender();
      },
    });
  }

  function copyCheckoutDomain(value) {
    try { navigator.clipboard.writeText('https://' + value); } catch (e) {}
    toast('Checkout address copied');
  }

  function openSuggestedDomainModal() {
    modal({
      title: 'Set branded checkout domain', width: 520, okText: 'Save',
      body: '<div class="muted" style="font-size:13px;margin-bottom:14px;line-height:1.55">Use a subdomain of your Shopify store domain. We recommend <b>checkout.' + esc(shopifyDomain.primaryDomain) + '</b>.</div><div class="sp-field"><label class="sp-label">Checkout subdomain</label><div class="sp-input-wrap"><input id="branded-checkout-domain" class="sp-input" value="' + esc(checkoutDomain.custom) + '" placeholder="checkout.' + esc(shopifyDomain.primaryDomain) + '"/></div><div class="sp-err" data-err="branded-checkout-domain"></div></div>',
      onOk: (m, close) => {
        const value = (m.querySelector('#branded-checkout-domain').value || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
        if (!validDomain(value) || value.split('.').length < 3) { setErr(m, 'branded-checkout-domain', 'Use a subdomain, for example checkout.' + shopifyDomain.primaryDomain); m.querySelector('#branded-checkout-domain').classList.add('err'); return; }
        checkoutDomain.custom = value; checkoutDomain.status = 'not_connected'; checkoutDomain.provider = ''; checkoutDomain.verificationMode = ''; checkoutDomain.verificationAttempt = 0; checkoutDomain.isChecking = false; close(); renderDomainList();
      },
    });
  }

  function openDnsProviderModal() {
    const option = (name, checked) => '<label class="dns-provider-option"><input type="radio" name="dns-provider" value="' + name + '"' + (checked ? ' checked' : '') + '/><span class="dns-provider-radio"></span><span><strong>' + name + '</strong><small>One-time authorization to add only this checkout CNAME.</small></span></label>';
    const current = checkoutDomain.provider && checkoutDomain.provider !== 'Manual DNS' ? checkoutDomain.provider : 'GoDaddy';
    modal({
      title: (checkoutDomain.verificationMode === 'manual' || domainStep === 'manual') ? 'Switch to automatic DNS setup' : 'Connect a DNS provider', width: 560, okText: 'Continue',
      body: '<style>.dns-provider-intro{font-size:13px;line-height:1.55;color:var(--ink-muted);margin-bottom:14px}.dns-provider-domain{padding:10px 12px;margin-bottom:14px;border-radius:8px;background:#f5f8fd;color:var(--ink);font-size:13px}.dns-provider-option{display:flex;align-items:flex-start;gap:10px;padding:12px;border:1px solid var(--hair);border-radius:9px;margin-top:8px;cursor:pointer}.dns-provider-option:hover{border-color:#a8c7ff;background:#fbfdff}.dns-provider-option input{position:absolute;opacity:0}.dns-provider-radio{width:16px;height:16px;margin-top:2px;border:1px solid #aeb8c8;border-radius:50%;flex:none}.dns-provider-option input:checked + .dns-provider-radio{border:5px solid var(--brand)}.dns-provider-option strong{display:block;color:var(--ink);font-size:13.5px}.dns-provider-option small{display:block;margin-top:3px;color:var(--ink-muted);font-size:12px;line-height:1.45}</style><div class="dns-provider-intro">Choose where DNS for <b>' + esc(shopifyDomain.primaryDomain) + '</b> is managed. BestCheckout will add <b>' + esc(checkoutDomain.custom) + '</b> automatically after you authorize the provider.</div><div class="dns-provider-domain">No manual CNAME record is required with a supported provider.</div>' + option('GoDaddy', current === 'GoDaddy') + option('Cloudflare', current === 'Cloudflare') + option('Namecheap', current === 'Namecheap'),
      onOk: (m, close) => {
        const selected = m.querySelector('input[name="dns-provider"]:checked');
        checkoutDomain.provider = selected ? selected.value : 'GoDaddy';
        checkoutDomain.verificationMode = 'automatic';
        checkoutDomain.verificationAttempt = 0;
        checkoutDomain.isChecking = false;
        close();
        location.hash = dnsProviderLoggedIn[checkoutDomain.provider]
          ? '#/settings/domains/provider-authorize'
          : '#/settings/domains/provider-login';
      },
    });
  }

  function dnsProviderInfo(name) {
    return DNS_PROVIDER_META[name] || DNS_PROVIDER_META.GoDaddy;
  }

  function checkoutCnameHost() {
    return (checkoutDomain.custom || 'checkout.yourdomain.com').split('.')[0] || 'checkout';
  }

  function removeDnsProviderOverlay() {
    const el = document.getElementById('bc-dns-provider-overlay');
    if (!el) return;
    if (el._onEsc) document.removeEventListener('keydown', el._onEsc);
    el.remove();
  }

  function cancelDnsProviderAuthorization() {
    removeDnsProviderOverlay();
    location.hash = '#/settings/domains';
    toast('Authorization cancelled. Your checkout domain was not changed.', 'warning');
  }

  function finishDnsProviderAuthorization() {
    checkoutDomain.status = 'pending_verification';
    checkoutDomain.verificationMode = 'automatic';
    checkoutDomain.verificationAttempt = 0;
    checkoutDomain.isChecking = false;
    removeDnsProviderOverlay();
    location.hash = '#/settings/domains/automatic';
  }

  function dnsProviderOverlayBody(step, provider, meta) {
    const host = checkoutCnameHost();
    const domain = checkoutDomain.custom;
    const zone = shopifyDomain.primaryDomain;
    if (step === 'login') {
      return '<div class="bc-dns-prov-brand">' + esc(provider) + '</div>' +
        '<h2 class="bc-dns-prov-title">' + esc(meta.loginTitle) + '</h2>' +
        '<p class="bc-dns-prov-lead">Sign in to authorize a one-time DNS update for <b>' + esc(zone) + '</b>.</p>' +
        '<label class="bc-dns-prov-label" for="bc-dns-email">Account email</label>' +
        '<input id="bc-dns-email" class="bc-dns-prov-input" data-dns-email type="email" autocomplete="username" placeholder="you@example.com"/>' +
        '<div class="bc-dns-prov-err" data-err="dns-email"></div>' +
        '<label class="bc-dns-prov-label" for="bc-dns-password">Account password</label>' +
        '<input id="bc-dns-password" class="bc-dns-prov-input" data-dns-password type="password" autocomplete="current-password" placeholder="Enter password"/>' +
        '<div class="bc-dns-prov-err" data-err="dns-password"></div>' +
        '<p class="bc-dns-prov-hint">Prototype: any email and password will continue.</p>' +
        '<button type="button" class="bc-dns-prov-primary" data-dns-signin>' + esc(meta.button) + '</button>' +
        '<button type="button" class="bc-dns-prov-link" data-dns-skip-login>Already signed in? Continue to authorization</button>';
    }
    if (step === 'authorize') {
      const proxyRow = provider === 'Cloudflare'
        ? '<div class="bc-dns-rec"><span>Proxy</span><strong>DNS only</strong></div>'
        : '';
      const proxyNote = provider === 'Cloudflare'
        ? '<p class="bc-dns-prov-warn">This record must stay DNS only. Do not enable the orange cloud.</p>'
        : '';
      return '<div class="bc-dns-prov-brand">' + esc(provider) + '</div>' +
        '<h2 class="bc-dns-prov-title">Authorize DNS records from BestCheckout</h2>' +
        '<p class="bc-dns-prov-lead">This is a one-time authorization. BestCheckout will not get permission to make later DNS changes.</p>' +
        '<div class="bc-dns-prov-app"><strong>BestCheckout</strong><span>wants to add one checkout CNAME on <b>' + esc(zone) + '</b></span></div>' +
        '<p class="bc-dns-prov-copy">' + esc(provider) + ' will write the following record for <b>' + esc(domain) + '</b>.</p>' +
        '<div class="bc-dns-rec-card">' +
          '<div class="bc-dns-rec"><span>Record type</span><strong>CNAME</strong></div>' +
          '<div class="bc-dns-rec"><span>Host</span><strong>' + esc(host) + '</strong></div>' +
          '<div class="bc-dns-rec"><span>Content</span><strong>' + PLATFORM_CNAME + '</strong></div>' +
          '<div class="bc-dns-rec"><span>TTL</span><strong>Auto</strong></div>' +
          proxyRow +
        '</div>' +
        '<p class="bc-dns-prov-warn">If this host already has a record, authorizing replaces it with this CNAME.</p>' +
        proxyNote +
        '<div class="bc-dns-prov-actions"><button type="button" class="bc-dns-prov-ghost" data-dns-cancel>Cancel</button><button type="button" class="bc-dns-prov-primary" data-dns-authorize>Authorize</button></div>';
    }
    return '<div class="bc-dns-prov-brand">' + esc(provider) + '</div>' +
      '<div class="bc-dns-prov-ok">' + I.check + '</div>' +
      '<h2 class="bc-dns-prov-title">Successfully updated DNS records</h2>' +
      '<p class="bc-dns-prov-lead">The CNAME for <b>' + esc(domain) + '</b> now points to <b>' + PLATFORM_CNAME + '</b>.</p>' +
      '<p class="bc-dns-prov-copy">Close this window to continue verification in BestCheckout. SSL is issued after the public record is found.</p>' +
      '<button type="button" class="bc-dns-prov-primary" data-dns-finish>Close and continue</button>';
  }

  function mountDnsProviderOverlay(step) {
    if (!checkoutDomain.provider || checkoutDomain.provider === 'Manual DNS') checkoutDomain.provider = 'GoDaddy';
    checkoutDomain.verificationMode = 'automatic';
    const provider = checkoutDomain.provider;
    const meta = dnsProviderInfo(provider);
    const host = checkoutCnameHost();
    const url = 'https://' + meta.host + '/domainconnect/v2/domainTemplates/providers/bestcheckout.com/services/checkout-cname?domain=' + encodeURIComponent(shopifyDomain.primaryDomain) + '&host=' + encodeURIComponent(host);
    removeDnsProviderOverlay();
    const overlay = h(
      '<div id="bc-dns-provider-overlay" class="bc-dns-prov-overlay" role="dialog" aria-modal="true" aria-label="' + esc(provider) + ' authorization">' +
        '<style>' +
          '.bc-dns-prov-overlay{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:24px;background:rgb(15 23 42 / 42%)}' +
          '.bc-dns-prov-win{width:min(560px,100%);max-height:min(88vh,760px);display:flex;flex-direction:column;border-radius:12px;overflow:hidden;background:#fff;box-shadow:0 24px 60px rgb(15 23 42 / 28%)}' +
          '.bc-dns-prov-chrome{display:flex;align-items:center;gap:10px;padding:8px 12px;background:#eceff3;border-bottom:1px solid #d7dde6}' +
          '.bc-dns-prov-dots{display:flex;gap:5px;flex:none}' +
          '.bc-dns-prov-dots i{width:10px;height:10px;border-radius:50%;background:#c5ccd6}' +
          '.bc-dns-prov-url{min-width:0;flex:1;display:flex;align-items:center;gap:6px;padding:5px 10px;border-radius:7px;background:#fff;color:#526072;font-size:12px;line-height:1.3}' +
          '.bc-dns-prov-url span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
          '.bc-dns-prov-x{width:28px;height:28px;border:0;border-radius:6px;background:transparent;color:#526072;cursor:pointer}' +
          '.bc-dns-prov-x:hover{background:#e2e7ee}' +
          '.bc-dns-prov-sim{padding:7px 16px;background:#f6f8fb;color:#5b6573;font-size:11.5px;font-weight:650;letter-spacing:.01em;border-bottom:1px solid #e7ecf2}' +
          '.bc-dns-prov-body{padding:22px 24px 24px;overflow:auto}' +
          '.bc-dns-prov-brand{color:' + meta.color + ';font-size:20px;font-weight:750;letter-spacing:-.03em;line-height:1}' +
          '.bc-dns-prov-title{margin:14px 0 0;color:' + meta.ink + ';font-size:22px;font-weight:700;line-height:1.25}' +
          '.bc-dns-prov-lead,.bc-dns-prov-copy{margin:8px 0 0;color:#526072;font-size:13.5px;line-height:1.55}' +
          '.bc-dns-prov-label{display:block;margin:16px 0 6px;color:' + meta.ink + ';font-size:12.5px;font-weight:650}' +
          '.bc-dns-prov-input{width:100%;height:40px;padding:0 12px;border:1px solid #cfd6e0;border-radius:8px;background:#fff;color:' + meta.ink + ';font-size:14px}' +
          '.bc-dns-prov-input:focus{outline:2px solid ' + meta.color + ';outline-offset:1px;border-color:' + meta.color + '}' +
          '.bc-dns-prov-input.err{border-color:#d92d20}' +
          '.bc-dns-prov-err{min-height:16px;margin-top:5px;color:#d92d20;font-size:12px;line-height:1.4}' +
          '.bc-dns-prov-hint{margin:8px 0 0;color:#6b7380;font-size:12px;line-height:1.45}' +
          '.bc-dns-prov-primary{display:block;width:100%;margin-top:16px;height:42px;border:0;border-radius:8px;background:' + meta.color + ';color:#fff;font-size:14px;font-weight:700;cursor:pointer}' +
          '.bc-dns-prov-primary:hover{filter:brightness(.96)}' +
          '.bc-dns-prov-ghost{height:42px;padding:0 16px;border:1px solid #cfd6e0;border-radius:8px;background:#fff;color:' + meta.ink + ';font-size:14px;font-weight:650;cursor:pointer}' +
          '.bc-dns-prov-link{display:block;width:100%;margin-top:10px;border:0;background:transparent;color:' + meta.color + ';font-size:12.5px;font-weight:650;cursor:pointer;text-align:center}' +
          '.bc-dns-prov-app{display:flex;flex-direction:column;gap:3px;margin-top:16px;padding:12px 13px;border:1px solid #e5eaf1;border-radius:9px;background:#f8fafc}' +
          '.bc-dns-prov-app strong{color:' + meta.ink + ';font-size:14px}' +
          '.bc-dns-prov-app span{color:#526072;font-size:12.5px;line-height:1.45}' +
          '.bc-dns-rec-card{margin-top:14px;border:1px solid #e5eaf1;border-radius:9px;overflow:hidden}' +
          '.bc-dns-rec{display:grid;grid-template-columns:88px 1fr;gap:10px;padding:10px 13px;border-top:1px solid #eef2f7;font-size:13px}' +
          '.bc-dns-rec:first-child{border-top:0}' +
          '.bc-dns-rec span{color:#6b7380}' +
          '.bc-dns-rec strong{color:' + meta.ink + ';font-weight:650;overflow-wrap:anywhere}' +
          '.bc-dns-prov-warn{margin:12px 0 0;padding:10px 12px;border-radius:8px;background:#fff7ed;color:#9a3412;font-size:12.5px;line-height:1.5}' +
          '.bc-dns-prov-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:18px}' +
          '.bc-dns-prov-actions .bc-dns-prov-primary{width:auto;margin-top:0;padding:0 18px}' +
          '.bc-dns-prov-ok{display:grid;place-items:center;width:44px;height:44px;margin-top:8px;border-radius:50%;background:#e8f8ef;color:#16875b}' +
          '@media(max-width:640px){.bc-dns-prov-overlay{padding:0;align-items:end}.bc-dns-prov-win{width:100%;max-height:94vh;border-radius:12px 12px 0 0}.bc-dns-prov-actions{flex-direction:column-reverse}.bc-dns-prov-actions .bc-dns-prov-primary,.bc-dns-prov-ghost{width:100%}}' +
        '</style>' +
        '<div class="bc-dns-prov-win">' +
          '<div class="bc-dns-prov-chrome">' +
            '<span class="bc-dns-prov-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
            '<div class="bc-dns-prov-url"><span>' + I.globe + '</span><span>' + esc(url) + '</span></div>' +
            '<button type="button" class="bc-dns-prov-x" data-dns-close aria-label="Close">' + I.x + '</button>' +
          '</div>' +
          '<div class="bc-dns-prov-sim">Simulated ' + esc(provider) + ' window · prototype</div>' +
          '<div class="bc-dns-prov-body">' + dnsProviderOverlayBody(step, provider, meta) + '</div>' +
        '</div>' +
      '</div>'
    );
    overlay._onEsc = (e) => {
      if (e.key !== 'Escape') return;
      if (step === 'done') finishDnsProviderAuthorization();
      else cancelDnsProviderAuthorization();
    };
    document.addEventListener('keydown', overlay._onEsc);
    overlay.onclick = (e) => {
      if (e.target !== overlay) return;
      if (step === 'done') finishDnsProviderAuthorization();
      else cancelDnsProviderAuthorization();
    };
    const closeBtn = overlay.querySelector('[data-dns-close]');
    if (closeBtn) closeBtn.onclick = () => {
      if (step === 'done') finishDnsProviderAuthorization();
      else cancelDnsProviderAuthorization();
    };
    const signin = overlay.querySelector('[data-dns-signin]');
    if (signin) signin.onclick = () => submitDnsProviderLogin(overlay);
    const skip = overlay.querySelector('[data-dns-skip-login]');
    if (skip) skip.onclick = () => {
      dnsProviderLoggedIn[provider] = true;
      location.hash = '#/settings/domains/provider-authorize';
    };
    const cancel = overlay.querySelector('[data-dns-cancel]');
    if (cancel) cancel.onclick = cancelDnsProviderAuthorization;
    const authorize = overlay.querySelector('[data-dns-authorize]');
    if (authorize) authorize.onclick = () => {
      checkoutDomain.status = 'pending_verification';
      location.hash = '#/settings/domains/provider-done';
    };
    const finish = overlay.querySelector('[data-dns-finish]');
    if (finish) finish.onclick = finishDnsProviderAuthorization;
    overlay.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || !e.target || e.target.tagName !== 'INPUT') return;
      e.preventDefault();
      if (signin) signin.click();
    });
    document.body.appendChild(overlay);
    const email = overlay.querySelector('[data-dns-email]');
    if (email) email.focus();
  }

  function submitDnsProviderLogin(overlay) {
    const emailInput = overlay.querySelector('[data-dns-email]');
    const passInput = overlay.querySelector('[data-dns-password]');
    const email = ((emailInput || {}).value || '').trim();
    const password = (passInput || {}).value || '';
    setErr(overlay, 'dns-email', '');
    setErr(overlay, 'dns-password', '');
    if (emailInput) emailInput.classList.remove('err');
    if (passInput) passInput.classList.remove('err');
    let blocked = false;
    if (!email) {
      setErr(overlay, 'dns-email', 'Enter your email.');
      if (emailInput) emailInput.classList.add('err');
      blocked = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErr(overlay, 'dns-email', 'Enter a valid email.');
      if (emailInput) emailInput.classList.add('err');
      blocked = true;
    }
    if (!password) {
      setErr(overlay, 'dns-password', 'Enter your password.');
      if (passInput) passInput.classList.add('err');
      blocked = true;
    }
    if (blocked) return;
    dnsProviderLoggedIn[checkoutDomain.provider || 'GoDaddy'] = true;
    location.hash = '#/settings/domains/provider-authorize';
  }

  // Both setup paths share the same domain lifecycle. The path only decides who
  // creates the CNAME (BestCheckout or the merchant); DNS/SSL outcomes remain
  // pending_verification → dns_error → ssl_pending → ssl_failed → connected.
  function openCheckoutDomainFlow(mode) {
    checkoutDomain.verificationMode = mode;
    if (mode === 'manual') checkoutDomain.provider = 'Manual DNS';
    location.hash = '#/settings/domains/' + mode;
  }

  function isActiveCheckoutDomainFlow(mode) {
    return location.hash === '#/settings/domains/' + mode;
  }

  function rerenderCheckoutDomainFlow(mode) {
    if (!isActiveCheckoutDomainFlow(mode)) return;
    renderDomains();
    // The flow re-renders after async DNS/SSL jobs finish. Re-apply the runtime
    // locale overlay so loading and error states follow the selected language.
    if (window.I18N && typeof window.I18N.apply === 'function') window.I18N.apply(root);
  }

  // Keep each asynchronous state visible long enough to be understood in the
  // prototype. Production timing is driven by the real DNS and SSL jobs.
  const DOMAIN_DNS_CHECK_DELAY = 2400;
  const DOMAIN_SSL_ISSUANCE_DELAY = 3200;

  function advanceCheckoutDomainVerification(mode) {
    if (checkoutDomain.isChecking || checkoutDomain.status === 'ssl_pending') return;
    checkoutDomain.verificationMode = mode;
    if (mode === 'manual') checkoutDomain.provider = 'Manual DNS';
    checkoutDomain.isChecking = true;
    rerenderCheckoutDomainFlow(mode);

    window.setTimeout(() => {
      checkoutDomain.isChecking = false;
      checkoutDomain.verificationAttempt = (checkoutDomain.verificationAttempt || 0) + 1;
      if (checkoutDomain.verificationAttempt === 1) {
        checkoutDomain.status = 'dns_error';
        rerenderCheckoutDomainFlow(mode);
        return;
      }

      checkoutDomain.status = 'ssl_pending';
      rerenderCheckoutDomainFlow(mode);
      window.setTimeout(() => {
        if (checkoutDomain.verificationAttempt === 2) {
          checkoutDomain.status = 'ssl_failed';
          rerenderCheckoutDomainFlow(mode);
          return;
        }
        checkoutDomain.status = 'connected';
        if (isActiveCheckoutDomainFlow(mode)) {
          location.hash = '#/settings/domains';
          toast('Checkout domain connected · SSL active');
        }
      }, DOMAIN_SSL_ISSUANCE_DELAY);
    }, DOMAIN_DNS_CHECK_DELAY);
  }

  // Matches BestShopio Settings → Domains: verification replaces the setup
  // panel with one centered, non-blocking task state for both DNS and SSL.
  function renderCheckoutDomainBindingScreen(mode) {
    const status = checkoutDomain.status;
    const checkingDns = checkoutDomain.isChecking && status !== 'ssl_failed';
    const isManual = mode === 'manual';
    const title = checkingDns ? 'Checking your DNS records…' : 'Connecting your domain…';
    const copy = checkingDns
      ? 'We\'re checking the records for ' + esc(checkoutDomain.custom) + '.'
      : 'We\'re securing ' + esc(checkoutDomain.custom) + '.';
    const pageTitle = isManual ? 'Set up ' : 'Connect ';
    const pageSubtitle = isManual ? 'Manual DNS setup' : 'Automatic DNS setup with ' + esc(checkoutDomain.provider || 'GoDaddy');
    const steps = isManual
      ? '<span class="sp ok"><span class="sn">' + I.check + '</span>Choose domain</span><span class="ln"></span>' +
          (checkingDns
            ? '<span class="sp on"><span class="sn">2</span>Checking DNS</span><span class="ln"></span><span class="sp"><span class="sn">3</span>Verify</span>'
            : '<span class="sp ok"><span class="sn">' + I.check + '</span>Add DNS record</span><span class="ln"></span><span class="sp on"><span class="sn">3</span>Connecting domain</span>')
      : '<span class="sp ok"><span class="sn">' + I.check + '</span>Choose domain</span><span class="ln"></span><span class="sp ok"><span class="sn">' + I.check + '</span>Connect provider</span><span class="ln"></span><span class="sp on"><span class="sn">3</span>' + (checkingDns ? 'Checking DNS' : 'Connecting domain') + '</span>';
    paint(
      '<style>' + DOMAIN_STYLES + '</style><div class="dom-wrap"><div class="flex items-center gap-3 mb-4"><button class="back-btn" data-domain-back title="Back">' + I.chevL + '</button><div><div class="page-title" style="font-size:20px">' + pageTitle + esc(checkoutDomain.custom) + '</div><div class="muted" style="font-size:13px;margin-top:2px">' + pageSubtitle + '</div></div></div><div class="dstep">' + steps + '</div><section class="panel card-pad"><div class="dbound dbinding"><span class="ssl-spin"></span><div class="page-title" style="font-size:20px">' + title + '</div><div class="muted" style="font-size:13.5px;margin-top:6px;line-height:1.6">' + copy + '</div><div class="muted" style="font-size:13.5px;margin-top:2px;line-height:1.6">This takes just a few seconds.</div><div class="muted" style="font-size:12.5px;margin-top:5px">You can safely leave this page.</div><div style="margin-top:20px"><button class="btn btn-gray" data-domain-back>Verify later</button></div></div></section></div>',
      false
    );
    root.querySelectorAll('[data-domain-back]').forEach((el) => el.onclick = () => { location.hash = '#/settings/domains'; });
  }

  function automaticCnameRecapHtml(provider) {
    const host = checkoutCnameHost();
    return '<div class="dns-tbl" style="margin-top:14px"><div class="dns-tr dns-th"><div class="dns-cell">Type</div><div class="dns-cell">Name</div><div class="dns-cell">Value</div></div><div class="dns-tr"><div class="dns-cell dns-mono">CNAME</div><div class="dns-cell dns-mono">' + esc(host) + '</div><div class="dns-cell dns-mono">' + PLATFORM_CNAME + '</div></div></div><div class="muted" style="font-size:12px;line-height:1.45;margin-top:8px">Written once at ' + esc(provider) + '. Shown here for confirmation only.</div>';
  }

  function renderAutomaticDomainSetup() {
    const provider = checkoutDomain.provider || 'GoDaddy';
    const status = checkoutDomain.status;
    const checking = checkoutDomain.isChecking;
    if (status === 'pending_verification' && !checking) {
      advanceCheckoutDomainVerification('automatic');
      return;
    }
    const pageTitle = (status === 'ssl_pending' || status === 'ssl_failed')
      ? 'Securing ' + esc(checkoutDomain.custom)
      : 'Checking DNS for ' + esc(checkoutDomain.custom);
    const body = checking
      ? '<div class="checkout-domain-verification is-pending"><span class="ssl-spin"></span><div><strong>' + (status === 'ssl_failed' ? 'Restarting SSL issuance' : 'Checking public DNS record') + '</strong><p>' + (status === 'ssl_failed' ? 'BestCheckout is starting SSL issuance again for this verified DNS record.' : 'BestCheckout is confirming the public CNAME for ' + esc(checkoutDomain.custom) + '.') + '</p></div></div>'
      : status === 'dns_error'
        ? '<div class="checkout-domain-verification is-error"><span>' + I.info + '</span><div><strong>DNS record not found</strong><p>BestCheckout could not confirm the public CNAME yet. The record may still be propagating. Retry to check again.</p></div></div>'
        : status === 'ssl_pending'
          ? '<div class="checkout-domain-verification is-pending"><span class="ssl-spin"></span><div><strong>SSL certificate is being issued</strong><p>DNS is verified. BestCheckout is securing ' + esc(checkoutDomain.custom) + ' now.</p></div></div>'
          : status === 'ssl_failed'
            ? '<div class="checkout-domain-verification is-error"><span>' + I.info + '</span><div><strong>DNS verified, SSL needs attention</strong><p>The DNS record is resolving, but SSL could not be issued yet. Retry to start SSL issuance again.</p></div></div>'
            : '<div class="checkout-domain-verification is-pending"><span class="ssl-spin"></span><div><strong>Checking public DNS record</strong><p>BestCheckout is confirming the public CNAME for ' + esc(checkoutDomain.custom) + '.</p></div></div>';
    const action = checking || status === 'ssl_pending'
      ? ''
      : (status === 'dns_error' || status === 'ssl_failed')
        ? '<button class="btn btn-primary" data-verify-automatic-domain>' + (status === 'dns_error' ? 'Retry DNS' : 'Retry SSL') + '</button>'
        : '';
    paint('<style>' + DOMAIN_STYLES + '.checkout-domain-verification{display:flex;align-items:flex-start;gap:10px;margin-top:16px;padding:12px 13px;border:1px solid var(--hair);border-radius:8px;font-size:12.5px;line-height:1.5}.checkout-domain-verification>span{display:inline-flex;flex:none;margin-top:1px}.checkout-domain-verification .ssl-spin{margin-top:3px}.checkout-domain-verification strong{display:block;font-size:13px}.checkout-domain-verification p{margin:3px 0 0}.checkout-domain-verification.is-error{border-color:#fecaca;background:#fff7f7;color:#a13b2b}.checkout-domain-verification.is-pending{border-color:#c9d9f7;background:#f7faff;color:var(--ink-body)}</style><div class="dom-wrap"><div class="flex items-center gap-3 mb-4"><button class="back-btn" data-domain-back title="Back">' + I.chevL + '</button><div><div class="page-title" style="font-size:20px">' + pageTitle + '</div><div class="muted" style="font-size:13px;margin-top:2px">Automatic DNS setup with ' + esc(provider) + '</div></div></div><div class="dstep"><span class="sp ok"><span class="sn">' + I.check + '</span>Choose domain</span><span class="ln"></span><span class="sp ok"><span class="sn">' + I.check + '</span>Connect provider</span><span class="ln"></span><span class="sp on"><span class="sn">3</span>Verify</span></div><section class="panel card-pad"><div class="card-title">Public DNS record</div><div class="muted" style="font-size:13px;line-height:1.6;margin-top:5px">' + esc(provider) + ' already wrote this CNAME. BestCheckout is confirming the public record, then issuing SSL. Your default checkout address stays available.</div>' + automaticCnameRecapHtml(provider) + body + '<div class="flex justify-end gap-2 mt-4"><button class="btn btn-gray" data-domain-back>Verify later</button>' + action + '</div></section></div>', false);
    root.querySelectorAll('[data-domain-back]').forEach((el) => el.onclick = () => { location.hash = '#/settings/domains'; });
    const verify = root.querySelector('[data-verify-automatic-domain]'); if (verify) verify.onclick = () => advanceCheckoutDomainVerification('automatic');
  }

  function renderManualDomainSetupLegacy() {
    const host = (checkoutDomain.custom || 'checkout.yourdomain.com').split('.')[0] || 'checkout';
    paint('<style>' + DOMAIN_STYLES + '</style><div class="dom-wrap"><div class="flex items-center gap-3 mb-4"><button class="back-btn" data-domain-back title="Back">' + I.chevL + '</button><div><div class="page-title" style="font-size:20px">Set up ' + esc(checkoutDomain.custom) + '</div><div class="muted" style="font-size:13px;margin-top:2px">Manual DNS setup</div></div></div><div class="dstep"><span class="sp ok"><span class="sn">' + I.check + '</span>Choose domain</span><span class="ln"></span><span class="sp on"><span class="sn">2</span>Add DNS record</span><span class="ln"></span><span class="sp"><span class="sn">3</span>Verify</span></div><section class="panel card-pad"><div class="card-title">Add this DNS record at your domain provider</div><div class="muted" style="font-size:13px;line-height:1.55;margin:4px 0 16px">Sign in to where you bought <b>' + esc(shopifyDomain.primaryDomain) + '</b> (e.g. GoDaddy, Namecheap, Alibaba Cloud) and add the record below. BestCheckout detects it automatically.</div><div class="dns-tbl"><div class="dns-tr dns-th"><div class="dns-cell">Type</div><div class="dns-cell">Name</div><div class="dns-cell">Value</div><div class="dns-cell"></div></div><div class="dns-tr"><div class="dns-cell dns-mono">CNAME</div><div class="dns-cell dns-mono">' + esc(host) + '</div><div class="dns-cell dns-mono">' + PLATFORM_CNAME + '</div><div class="dns-cell"><button class="dns-copy" data-copy-manual-domain>Copy</button></div></div></div><div class="ssl-pill"><span class="ssl-spin"></span>After adding the record, click Verify now to check your domain.</div><div class="flex justify-end gap-2 mt-4"><button class="btn btn-gray" data-domain-back>Verify later</button><button class="btn btn-primary" data-finish-manual>Verify now</button></div></section></div>', false);
    root.querySelectorAll('[data-domain-back]').forEach((el) => el.onclick = () => { location.hash = '#/settings/domains'; });
    root.querySelector('[data-copy-manual-domain]').onclick = () => { try { navigator.clipboard.writeText('CNAME ' + host + ' ' + PLATFORM_CNAME); } catch (e) {} toast('CNAME record copied'); };
    addDomainGuideLink(root.querySelector('[data-finish-manual]').parentElement);
    root.querySelector('[data-finish-manual]').onclick = () => { checkoutDomain.provider = 'Manual DNS'; checkoutDomain.status = 'connected'; location.hash = '#/settings/domains'; toast('Checkout domain connected · SSL active'); };
  }

  function renderManualDomainSetup() {
    const host = (checkoutDomain.custom || 'checkout.yourdomain.com').split('.')[0] || 'checkout';
    const status = checkoutDomain.status;
    const checking = checkoutDomain.isChecking;
    if (checking || status === 'ssl_pending') return renderCheckoutDomainBindingScreen('manual');
    const feedback = checking
      ? '<div class="checkout-domain-verification is-pending"><span class="ssl-spin"></span><div><strong>' + (status === 'ssl_failed' ? 'Restarting SSL issuance' : 'Checking DNS records') + '</strong><p>' + (status === 'ssl_failed' ? 'BestCheckout is starting SSL issuance again for this verified DNS record.' : 'BestCheckout is checking the CNAME record before it can issue SSL.') + '</p></div></div>'
      : status === 'dns_error'
      ? '<div class="checkout-domain-verification is-error"><span>' + I.info + '</span><div><strong>DNS record not found</strong><p>We could not find this DNS record yet. Check the record details, then verify again.</p></div></div>'
      : status === 'ssl_pending'
        ? '<div class="checkout-domain-verification is-pending"><span class="ssl-spin"></span><div><strong>SSL certificate is being issued</strong><p>DNS is verified. BestCheckout is securing this checkout address now.</p></div></div>'
        : status === 'ssl_failed'
        ? '<div class="checkout-domain-verification is-error"><span>' + I.info + '</span><div><strong>DNS verified, SSL needs attention</strong><p>The DNS record is resolving, but SSL could not be issued yet. Retry to start SSL issuance again.</p></div></div>'
        : status === 'connected'
          ? '<div class="checkout-domain-verification is-success"><span>' + I.check + '</span><div><strong>Checkout domain connected</strong><p>DNS and SSL are active. Buyers can now use this address securely.</p></div></div>'
        : '<div class="ssl-pill"><span class="ssl-spin"></span>After adding the record, click Verify now to check your domain.</div>';
    const action = status === 'connected'
      ? '<button class="btn btn-primary" data-domain-back>Back to checkout domain</button>'
      : checking || status === 'ssl_pending'
        ? ''
        : '<button class="btn btn-primary" data-verify-manual-domain>' + (status === 'dns_error' ? 'Verify again' : status === 'ssl_failed' ? 'Retry SSL' : 'Verify now') + '</button>';
    const stepThree = status === 'connected'
      ? '<span class="sp ok"><span class="sn">' + I.check + '</span>Verified</span>'
      : '<span class="sp"><span class="sn">3</span>Verify</span>';
    paint(
      '<style>' + DOMAIN_STYLES +
        '.checkout-domain-verification{display:flex;align-items:flex-start;gap:10px;margin-top:16px;padding:12px 13px;border:1px solid var(--hair);border-radius:8px;font-size:12.5px;line-height:1.5}.checkout-domain-verification>span{display:inline-flex;flex:none;margin-top:1px}.checkout-domain-verification .ssl-spin{margin-top:3px}.checkout-domain-verification strong{display:block;font-size:13px}.checkout-domain-verification p{margin:3px 0 0}.checkout-domain-verification.is-error{border-color:#fecaca;background:#fff7f7;color:#a13b2b}.checkout-domain-verification.is-success{border-color:#b8e6cc;background:#f3fcf6;color:#16794e}.checkout-domain-verification.is-pending{border-color:#c9d9f7;background:#f7faff;color:var(--ink-body)}' +
      '</style><div class="dom-wrap"><div class="flex items-center gap-3 mb-4"><button class="back-btn" data-domain-back title="Back">' + I.chevL + '</button><div><div class="page-title" style="font-size:20px">Set up ' + esc(checkoutDomain.custom) + '</div><div class="muted" style="font-size:13px;margin-top:2px">Manual DNS setup</div></div></div><div class="dstep"><span class="sp ok"><span class="sn">' + I.check + '</span>Choose domain</span><span class="ln"></span><span class="sp on"><span class="sn">2</span>Add DNS record</span><span class="ln"></span>' + stepThree + '</div><section class="panel card-pad"><div class="card-title">Add this DNS record at your domain provider</div><div class="muted" style="font-size:13px;line-height:1.55;margin:4px 0 16px">Sign in to where you bought <b>' + esc(shopifyDomain.primaryDomain) + '</b> (e.g. GoDaddy, Namecheap, Alibaba Cloud) and add the record below. BestCheckout detects it automatically.</div><div class="dns-tbl"><div class="dns-tr dns-th"><div class="dns-cell">Type</div><div class="dns-cell">Name</div><div class="dns-cell">Value</div><div class="dns-cell"></div></div><div class="dns-tr"><div class="dns-cell dns-mono">CNAME</div><div class="dns-cell dns-mono">' + esc(host) + '</div><div class="dns-cell dns-mono">' + PLATFORM_CNAME + '</div><div class="dns-cell"><button class="dns-copy" data-copy-manual-domain>Copy</button></div></div></div>' + feedback + '<div class="flex justify-end gap-2 mt-4">' + (status === 'connected' ? '' : '<button class="btn btn-gray" data-domain-back>Verify later</button>') + action + '</div></section></div>',
      false
    );
    root.querySelectorAll('[data-domain-back]').forEach((el) => el.onclick = () => { location.hash = '#/settings/domains'; });
    root.querySelector('[data-copy-manual-domain]').onclick = () => { try { navigator.clipboard.writeText('CNAME ' + host + ' ' + PLATFORM_CNAME); } catch (e) {} toast('CNAME record copied'); };
    addDomainGuideLink(root.querySelector('[data-verify-manual-domain]')?.parentElement);
    const verify = root.querySelector('[data-verify-manual-domain]'); if (verify) verify.onclick = () => advanceCheckoutDomainVerification('manual');
  }

  function renderDomainList() {
    return renderCheckoutDomainExperience();
    const badge = DOMAIN_BADGE[checkoutDomain.status] || DOMAIN_BADGE.connected;
    paint(
      '<style>' + DOMAIN_STYLES +
        '.checkout-domain-card{border:1px solid var(--hair);border-radius:12px;background:#fff;padding:20px}.checkout-domain-top{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.checkout-domain-icon{width:40px;height:40px;border-radius:10px;background:#eef3ff;color:var(--brand);display:grid;place-items:center;flex:none}.checkout-domain-eyebrow{font-size:12px;font-weight:600;color:var(--ink-muted);margin-bottom:5px}.checkout-domain-name{font-size:16px;line-height:1.35;font-weight:600;color:var(--ink)}.checkout-domain-note{font-size:12.5px;line-height:1.55;color:var(--ink-muted);margin-top:6px}.checkout-domain-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:20px;padding-top:16px;border-top:1px solid var(--hair)}.checkout-domain-fact{min-width:0}.checkout-domain-fact small{display:block;color:var(--ink-muted);font-size:11px;margin-bottom:4px}.checkout-domain-fact strong{display:block;color:var(--ink-body);font-size:13px;font-weight:600;line-height:1.4}.checkout-domain-assurance{display:flex;gap:10px;align-items:flex-start;margin-top:16px;padding:12px 13px;border-radius:8px;background:#f7f9fc;color:var(--ink-body);font-size:12.5px;line-height:1.55}.checkout-domain-assurance svg{color:var(--brand);width:18px;height:18px;flex:none;margin-top:1px}@media(max-width:720px){.checkout-domain-top{flex-direction:column}.checkout-domain-grid{grid-template-columns:1fr;gap:10px}}' +
        '</style><div class="dom-wrap">' +
        pageHead('Checkout domain', 'Set the secure address buyers see throughout a BestCheckout purchase flow: checkout, Upsell, Downsell, and Thank you pages. Your Shopify storefront domain stays unchanged.',
          '<button class="btn btn-primary domain-change-action" data-add-domain>Change checkout domain</button>') +
        '<section class="checkout-domain-card"><div class="checkout-domain-top"><div class="flex" style="gap:12px"><span class="checkout-domain-icon">' + I.globe + '</span><div><div class="checkout-domain-eyebrow">Checkout address</div><div class="checkout-domain-name">' + esc(checkoutDomain.domain) + '</div><div class="checkout-domain-note">Used throughout each BestCheckout purchase flow.</div></div></div><span class="pill ' + badge.cls + '"><span class="dot"></span><span>' + badge.label + '</span><span> · </span><span>SSL active</span></span></div>' +
          '<div class="checkout-domain-grid"><div class="checkout-domain-fact"><small>Used on</small><strong>Checkout · Upsell · Downsell · Thank you pages</strong></div><div class="checkout-domain-fact"><small>SSL</small><strong>Active · renews automatically</strong></div><div class="checkout-domain-fact"><small>Shopify storefront</small><strong>lavender-labs.myshopify.com</strong></div></div>' +
          '<div class="checkout-domain-assurance">' + I.info + '<span>Your Shopify storefront keeps its current address. This domain is used only for BestCheckout purchase-flow pages: checkout, Upsell, Downsell, and Thank you.</span></div>' +
        '</section>' +
        '<div class="set-note" style="margin-top:18px"><div class="card-title" style="margin-bottom:4px">One domain, one checkout experience</div>' +
          '<div class="muted" style="font-size:12.5px;line-height:1.5">A branded checkout domain helps buyers recognize your store while BestCheckout handles the secure checkout experience.</div></div>' +
      '</div>',
      false
    );
    root.querySelector('[data-add-domain]').onclick = openAddDomainModal;
  }
  function renderAddDomainDNS() {
    const dom = pendingDomain || 'yourdomain.com';
    const host = dom.split('.')[0] || 'checkout';
    paint(
      '<style>' + DOMAIN_STYLES + '</style><div class="dom-wrap">' +
        pageHead('Set checkout domain') +
        '<div class="dstep">' +
          '<span class="sp ok"><span class="sn">' + I.check + '</span>Choose checkout domain</span><span class="ln"></span>' +
          '<span class="sp on"><span class="sn">2</span>Configure DNS</span><span class="ln"></span>' +
          '<span class="sp"><span class="sn">3</span>Ready</span>' +
        '</div>' +
        '<div class="panel card-pad">' +
          '<div class="card-title">Add this DNS record at your domain provider</div>' +
          '<div class="muted" style="font-size:13px;margin:4px 0 16px;line-height:1.5">Sign in to where you bought <b>' + esc(shopifyDomain.primaryDomain) + '</b> (e.g. GoDaddy, Namecheap, Alibaba Cloud) and add the record below. BestCheckout detects it automatically.</div>' +
          '<div class="dns-tbl">' +
            '<div class="dns-tr dns-th"><div class="dns-cell">Type</div><div class="dns-cell">Name</div><div class="dns-cell">Value</div><div class="dns-cell"></div></div>' +
            '<div class="dns-tr"><div class="dns-cell dns-mono">CNAME</div><div class="dns-cell dns-mono">' + esc(host) + '</div><div class="dns-cell dns-mono">' + PLATFORM_CNAME + '</div><div class="dns-cell"><button class="dns-copy" data-copy="' + PLATFORM_CNAME + '">Copy</button></div></div>' +
          '</div>' +
          (domainVerifyFailed
            ? '<div class="dns-fail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><div><b>We couldn\'t detect your CNAME yet.</b> DNS changes can take up to 30 minutes to take effect. Double-check the record above, then verify again.</div></div>'
            : '<div class="ssl-pill"><span class="ssl-spin"></span>After adding the record, click Verify now to check your domain.</div>') +
          '<div class="flex items-center justify-between" style="margin-top:22px">' +
            '<a class="lnk" data-guide-faq style="font-size:13px;cursor:pointer">Having issues? View the setup guide</a>' +
            '<div class="flex" style="gap:10px"><button class="btn btn-gray" data-verify-later>Verify later</button><button class="btn btn-primary" data-verify-now>' + (domainVerifyFailed ? 'Verify again' : 'Verify now') + '</button></div>' +
          '</div>' +
        '</div>' +
      '</div>',
      false
    );
    root.querySelectorAll('[data-copy]').forEach((b) => b.onclick = () => { try { navigator.clipboard.writeText(b.getAttribute('data-copy')); } catch (e) {} toast('Copied'); });
    root.querySelector('[data-verify-later]').onclick = () => { location.hash = '#/settings/domains'; };
    root.querySelector('[data-verify-now]').onclick = () => {
      if (!domainVerifyFailed) { domainVerifyFailed = true; renderAddDomainDNS(); }    // first check: DNS not propagated yet → show failure state
      else { domainVerifyFailed = false; location.hash = '#/settings/domains/bound'; } // retry: records detected → bound
    };
    root.querySelector('[data-guide-faq]').onclick = () => openDomainGuide();
  }
  function renderAddDomainBound() {
    const dom = pendingDomain || 'yourdomain.com';
    paint(
      '<style>' + DOMAIN_STYLES + '</style><div class="dom-wrap">' +
        pageHead('Set checkout domain') +
        '<div class="dstep">' +
          '<span class="sp ok"><span class="sn">' + I.check + '</span>Choose checkout domain</span><span class="ln"></span>' +
          '<span class="sp ok"><span class="sn">' + I.check + '</span>Configure DNS</span><span class="ln"></span>' +
          '<span class="sp on"><span class="sn">3</span>Ready</span>' +
        '</div>' +
        '<div class="panel card-pad"><div class="dbound">' +
          '<div class="ck"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></div>' +
          '<div class="page-title" style="font-size:20px"><span>' + esc(dom) + '</span><span> is ready for checkout</span></div>' +
          '<div class="muted" style="font-size:13.5px;margin-top:6px;line-height:1.6">Buyers will use <b>https://' + esc(dom) + '</b> on your BestCheckout checkout, Upsell, Downsell, and Thank you pages. Your Shopify storefront domain is unchanged.</div>' +
          '<div style="color:#2bb673;font-weight:600;font-size:13px;margin-top:8px">SSL active · auto-renews before expiry</div>' +
          '<div style="margin-top:20px"><button class="btn btn-primary" data-back-domains>Back to checkout domain</button></div>' +
        '</div></div>' +
      '</div>',
      false
    );
    root.querySelector('[data-back-domains]').onclick = () => {
      if (pendingDomain) checkoutDomain = { domain: pendingDomain, status: 'connected' };
      pendingDomain = '';
      location.hash = '#/settings/domains';
    };
  }
  function renderDomains() {
    if (domainStep === 'email-sending') { location.hash = '#/settings/notifications/sender-domain'; return; }
    if (domainStep === 'automatic') return renderAutomaticDomainSetup();
    if (domainStep === 'manual') return renderManualDomainSetup();
    if (domainStep === 'add') return renderAddDomainDNS();
    if (domainStep === 'bound') return renderAddDomainBound();
    if (domainStep === 'provider-login' || domainStep === 'provider-authorize' || domainStep === 'provider-done') {
      renderDomainList();
      mountDnsProviderOverlay(domainStep.replace('provider-', ''));
      return;
    }
    return renderDomainList();
  }
  function validDomain(v) {
    return /^(?!www\.)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(v);
  }
  function openAddDomainModal() {
    modal({
      title: 'Set checkout domain', width: 520, okText: 'Next',
      body:
        '<div class="muted" style="font-size:13px;margin-bottom:14px">Use a subdomain for the buyer checkout, such as <b>checkout.yourdomain.com</b>. Your Shopify storefront domain will not change.</div>' +
        '<div class="sp-field"><label class="sp-label">Checkout domain</label><div class="sp-input-wrap"><input id="add-dom" class="sp-input" placeholder="checkout.yourdomain.com" style="padding-right:14px"/></div><div class="sp-err" data-err="add-dom"></div></div>',
      onOk: (m, close) => {
        const v = (m.querySelector('#add-dom').value || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
        setErr(m, 'add-dom', ''); m.querySelector('#add-dom').classList.remove('err');
        if (!v) { setErr(m, 'add-dom', 'Please enter a checkout domain'); m.querySelector('#add-dom').classList.add('err'); return; }
        if (!validDomain(v) || v.split('.').length < 3) { setErr(m, 'add-dom', 'Use a subdomain, for example checkout.yourdomain.com'); m.querySelector('#add-dom').classList.add('err'); return; }
        if (checkoutDomain.domain === v) { setErr(m, 'add-dom', 'This is already your checkout domain'); m.querySelector('#add-dom').classList.add('err'); return; }
        pendingDomain = v; domainVerifyFailed = false; close(); location.hash = '#/settings/domains/add';
      },
    });
  }
  function deleteDomain(dom) {
    confirm({
      title: 'Remove this domain?', okText: 'Remove', danger: true,
      content: 'Customers will no longer reach your store at ' + dom + '. You can re-add it later.',
      onOk: () => { domainsData = domainsData.filter((d) => d.domain !== dom); toast('Domain removed'); renderDomainList(); },
    });
  }
  function setPrimaryDomain(dom) {
    domainsData.forEach((d) => { d.primary = (d.domain === dom); if (d.domain === dom) d.redirectTo = null; });
    toast('Primary domain updated'); renderDomainList();
  }
  // "Redirect" = send this domain's visitors (301) to the primary domain, so every
  // address resolves to one canonical store URL (good for SEO + branding).
  function redirectDomain(dom) {
    const primary = domainsData.find((d) => d.primary);
    if (!primary) { toast('Set a primary domain first'); return; }
    const d = domainsData.find((x) => x.domain === dom);
    if (d) { d.redirectTo = primary.domain; toast('Now redirecting to ' + primary.domain); renderDomainList(); }
  }
  function verifyDomain(dom) {
    const d = domainsData.find((x) => x.domain === dom);
    if (d) { d.status = 'connected'; }
    toast('Domain connected · SSL active'); renderDomainList();
  }
  function addDomainGuideLink(actionRow) {
    if (!actionRow) return;
    const actions = document.createElement('div');
    actions.className = 'flex';
    actions.style.gap = '10px';
    while (actionRow.firstChild) actions.appendChild(actionRow.firstChild);
    const guide = document.createElement('a');
    guide.className = 'lnk';
    guide.href = '#';
    guide.style.cssText = 'font-size:13px;cursor:pointer';
    guide.textContent = 'Having issues? View the setup guide';
    guide.onclick = (event) => { event.preventDefault(); openDomainGuide(); };
    const supportLinks = document.createElement('div');
    supportLinks.className = 'flex';
    supportLinks.style.cssText = 'gap:12px;flex-wrap:wrap';
    supportLinks.append(guide);
    actionRow.style.justifyContent = 'space-between';
    actionRow.style.alignItems = 'center';
    actionRow.style.flexWrap = 'wrap';
    actionRow.append(supportLinks, actions);
    if (window.I18N && window.I18N.apply) window.I18N.apply(supportLinks);
  }

  // "Having issues? View the setup guide" — DNS records recap + troubleshooting.
  function openDomainGuide() {
    const host = (pendingDomain || checkoutDomain.custom || 'checkout.yourdomain.com').split('.')[0] || 'checkout';
    modal({
      title: 'Connecting your checkout domain', width: 580, okText: 'Got it', hideCancel: true,
      body:
        '<div class="muted" style="font-size:13px;margin-bottom:14px;line-height:1.6">At your domain provider (GoDaddy, Namecheap, Alibaba Cloud, …), add this DNS record. We detect it automatically and issue SSL for the checkout domain.</div>' +
        '<div class="dns-tbl" style="margin-bottom:16px">' +
          '<div class="dns-tr dns-th" style="grid-template-columns:96px 90px 1fr"><div class="dns-cell">Type</div><div class="dns-cell">Name</div><div class="dns-cell">Value</div></div>' +
          '<div class="dns-tr" style="grid-template-columns:96px 90px 1fr"><div class="dns-cell dns-mono">CNAME</div><div class="dns-cell dns-mono">' + esc(host) + '</div><div class="dns-cell dns-mono">' + PLATFORM_CNAME + '</div></div>' +
        '</div>' +
        '<div style="font-weight:600;font-size:13.5px;color:var(--ink);margin-bottom:8px">If it isn\'t verifying</div>' +
        '<ul style="margin:0;padding-left:18px;color:var(--ink-body);font-size:13px;line-height:1.75">' +
          '<li>DNS changes can take up to 30 minutes — sometimes a few hours — to take effect. Wait, then verify again.</li>' +
          '<li>Remove any old DNS record on <b>' + esc(host) + '</b> that points elsewhere.</li>' +
          '<li>If your domain is proxied (e.g. Cloudflare), set the records to <b>DNS only</b>, not proxied.</li>' +
          '<li>Copy the values exactly — a typo or trailing dot will fail.</li>' +
        '</ul>',
      onOk: (m, close) => close(),
    });
  }

  // ===========================================================================
  // NOTIFICATIONS (V1.141) — transactional email config, per store.
  //   List (events grouped) -> Editor (left form + live desktop/mobile preview)
  //   + Brand settings (shared tokens). Merge tags + dynamic "blocks" expand in
  //   the preview against sample order data, so the body can't be broken.
  //   sub-state: notifSub = null (list) | 'brand' | <eventCode> (editor)
  // ===========================================================================
  let notifSub = null;
  let notifDevice = 'desktop';
  let notifEditorMode = 'preview';
  let nfBaseline = null;
  let nfInsertTarget = 'nf-template';
  let nfInsertSelection = { id: null, start: null, end: null };

  // sample order data the preview renders against (resolves {{merge.tags}})
  const NF_SAMPLE = {
    'customer.first_name': 'Emma', 'customer.name': 'Emma Johnson',
    'order.number': '1042', 'order.detail_url': '#', 'order.invoice_url': '#', 'order.currency': 'US$', 'order.date': 'June 10, 2026',
    'order.subtotal': 'US$ 174.66', 'order.discount': '-US$ 5.00', 'order.discount_code': 'WELCOME5',
    'order.shipping': 'Free', 'order.shipping_original': 'US$ 8.99', 'order.shipping_discount': '-US$ 8.99', 'order.shipping_discount_code': 'FREESHIP', 'order.tax': 'US$ 0.00',
    'order.total': 'US$ 169.66', 'order.total_paid': 'US$ 84.88', 'order.total_discount': 'US$ 46.59',
    'order.shipping_address': 'Emma Johnson, 2261 Market St, San Francisco, CA 94114, US',
    'order.billing_address': 'Emma Johnson, 2261 Market St, San Francisco, CA 94114, US',
    'order.payment_brand': 'VISA', 'order.shipping_method': 'Standard shipping',
    'order.payment_method': 'Visa ···· 4242',
    'shipment.tracking_number': 'LX123456789CN', 'shipment.carrier': 'YunExpress', 'shipment.tracking_url': '#',
    'refund.amount': 'US$ 84.78',
    'refund.transactions': [
      { method: 'Visa', amount: 'US$ 55.98' },
      { method: 'Visa', amount: 'US$ 28.80' },
    ],
    'checkout.recovery_url': '../hosted-checkout/index.html?token=rcv_1042_demo',
  };
  let nfPreviewEvent = '';
  const NF_ITEMS = [
    {
      kind: 'bundle', name: 'Coffee Office Pack', qty: 1, originalPrice: 'US$ 69.97', price: 'US$ 55.98',
      subscription: { cadence: 'Delivery every 2 months' },
      discounts: [{ label: 'Bundle discount', amount: '-US$ 7.99' }, { label: 'Subscription discount', amount: '-US$ 6.00' }],
      children: [
        { name: 'Signature Blend Coffee 500g', variant: 'Whole bean / 2 Pack', qty: 2 },
        { name: 'Coffee Brew Guide', variant: 'Digital download', qty: 1 },
      ],
    },
    {
      kind: 'bundle', name: 'Focus Gum - Multipack', qty: 1, originalPrice: 'US$ 57.30', price: 'US$ 49.30',
      discounts: [{ label: 'Bundle discount', amount: '-US$ 8.00' }],
      children: [
        { name: 'Neurix Focus & Energy Gum', variant: 'Mint / 12 Pack', qty: 2 },
        { name: 'Neurix Focus & Energy Gum', variant: 'Citrus / 12 Pack', qty: 2 },
      ],
    },
    {
      name: 'Whey Protein 1kg', variant: 'Vanilla / 1kg', qty: 1, originalPrice: 'US$ 39.00', price: 'US$ 31.59',
      subscription: { cadence: 'Delivery every 1 month' },
      discounts: [{ label: 'Subscription discount', amount: '-US$ 3.90' }, { label: 'Product discount', amount: '-US$ 3.51' }],
    },
    { name: 'Daily Multivitamin (60 ct)', variant: '60 capsules', qty: 1, originalPrice: 'US$ 32.00', price: 'US$ 28.80', discounts: [{ label: 'Product discount', amount: '-US$ 3.20' }] },
    { name: 'Stainless Steel Coffee Scoop', variant: '30 ml', qty: 1, price: 'US$ 8.99' },
  ];
  const nfStatusPill = (c) => c.enabled
    ? '<span class="pill pill-green"><span class="dot"></span>On</span>'
    : '<span class="pill pill-gray"><span class="dot"></span>Off</span>';

  function nfFindEvent(code) {
    for (const g of D.notifications.groups) { const e = (g.events || []).find((x) => x.code === code); if (e) return { ev: e, group: g }; }
    return null;
  }
  function nfEditorPath(code, mode) {
    const base = '#/settings/notifications/' + encodeURIComponent(code);
    return mode === 'code' ? base + '/edit' : base;
  }
  function nfVariablePanel(ev) {
    const tx = (text) => window.I18N && typeof window.I18N.t === 'function' ? window.I18N.t(text) : text;
    const isAbandoned = ev.code === 'abandoned_checkout';
    const isOrderEmail = ['checkout_purchase_finalized', 'checkout_refunded', 'abandoned_checkout'].includes(ev.code);
    const item = (token, kind) =>
      '<span class="nf-var-token"><button type="button" class="nf-var-insert" data-insert-token="' + esc(token) + '" data-token-kind="' + kind + '" title="' + tx('Click a variable to insert it at the cursor. Blocks are inserted into the email body.') + '"><code>{{' + esc(token) + '}}</code></button><button type="button" class="nf-var-copy" data-copy-token="' + esc(token) + '" title="' + tx('Copy') + '">' + tx('Copy') + '</button></span>';
    const group = (title, tokens, kind) => tokens.length
      ? '<div class="nf-var-group"><div class="nf-var-group-title">' + tx(title) + '</div><div class="nf-var-token-list">' + tokens.map((token) => item(token, kind)).join('') + '</div></div>'
      : '';
    const orderTokens = ['order.number', 'order.date', 'order.detail_url', 'order.currency'];
    const amountTokens = ['order.subtotal', 'order.discount', 'order.shipping', 'order.tax', 'order.total', 'order.total_paid', 'order.total_discount'];
    const addressTokens = ['order.shipping_address', 'order.billing_address', 'order.payment_brand', 'order.payment_method', 'order.shipping_method'];
    const refundTokens = ev.code === 'checkout_refunded' ? ['refund.amount'] : [];
    const blockTokens = ev.code === 'checkout_refunded'
      ? ['block.refund_summary']
      : isAbandoned
        ? ['block.cta_button', 'block.order_summary']
      : ['block.cta_button', 'block.order_summary', 'block.customer_information'];
    return '<section class="nf-variable-panel"><div class="nf-variable-panel-head"><div><div class="nf-variable-panel-title">' + tx('Available variables') + '</div><div class="nf-variable-panel-copy">' + tx('Click a variable to insert it at the cursor. Blocks are inserted into the email body.') + '</div></div><div class="nf-variable-panel-note">' + tx('Only the variables and blocks listed here are supported.') + '</div></div><div class="nf-variable-grid">' +
      group('Customer', ['customer.first_name', 'customer.name'], 'scalar') +
      group('Store', ['store.name', 'store.url', 'store.contact_email'], 'scalar') +
      group('Checkout', isAbandoned ? ['checkout.recovery_url'] : [], 'scalar') +
      (isOrderEmail ? group('Order', orderTokens, 'scalar') + group('Order amounts', amountTokens, 'scalar') + (isAbandoned ? '' : group('Addresses', addressTokens, 'scalar')) : '') +
      group('Refund', refundTokens, 'scalar') + group('Prebuilt blocks', blockTokens, 'block') +
    '</div></section>';
  }
  const nfSwitch = (on, code) => '<label class="set-switch' + (on ? ' on' : '') + '" data-nf-toggle="' + code + '"><span class="set-knob"></span></label>';
  function nfActiveDomain() {
    const s = D.notifications.sender;
    const active = (s.domains || []).find((d) => d.id === s.activeDomainId);
    return active && (active.status === 'verified' || active.status === 'platform') ? active : null;
  }
  function nfSenderDomain() {
    const s = D.notifications.sender;
    return nfActiveDomain() || (s.domains || []).find((d) => d.default) || (s.domains || [])[0] || null;
  }
  function nfSenderAddress() {
    const s = D.notifications.sender, d = nfSenderDomain();
    const localPart = d && d.default
      ? (s.platformLocalPart || s.profile.localPart || 'orders')
      : (s.profile.localPart || s.platformLocalPart || 'orders');
    return localPart + '@' + (d ? d.domain : '');
  }
  function nfReplyToAddress() {
    const brand = D.notifications.brand || {};
    return D.notifications.sender.profile.replyTo || brand.contactEmail || brand.storeOwnerEmail || nfSenderAddress();
  }
  function nfBuildBody(ev, headline, copy) {
    const opening = '<h2 class="nf-h">' + esc(headline || '') + '</h2><p class="nf-lead">' + esc(copy || '') + '</p>';
    if (ev.code === 'checkout_purchase_finalized') return opening + '{{block.cta_button}}\n{{block.order_summary}}\n{{block.customer_information}}';
    if (ev.code === 'order_shipped') return opening + '{{block.tracking}}\n{{block.shipment_items}}\n{{block.cta_button}}';
    if (ev.code === 'checkout_refunded') {
      const refundCopy = esc(copy || '').replace(/\{\{\s*refund\.amount\s*\}\}/gi, '<strong>{{refund.amount}}</strong>');
      return '<h2 class="nf-h">' + esc(headline || '') + '</h2><p class="nf-lead">' + refundCopy + '</p>{{block.refund_summary}}';
    }
    if (ev.code === 'abandoned_checkout') return opening + '{{block.cta_button}}\n{{block.order_summary}}';
    return opening + '{{block.cta_button}}\n{{block.order_summary}}\n{{block.shipping_address}}';
  }
  function nfTemplateSource(ev, headline, copy) {
    return nfBuildBody(ev, headline, copy);
  }
  // Refund notices do not include an invoice. Strip a stale editor draft too,
  // so the preview and its saved template stay consistent with that contract.
  function nfSanitizeTemplate(ev, source) {
    const body = String(source || '');
    return (ev.code === 'checkout_purchase_finalized' || ev.code === 'checkout_refunded')
      ? body.replace(/\s*\{\{\s*block\.invoice\s*\}\}\s*/gi, '\n')
      : body;
  }

  // resolve a scalar merge tag against brand + sample data
  function nfResolve(key, b) {
    if (key === 'store.name') return b.storeName;
    if (key === 'store.url') return 'lavender-labs.myshopify.com';
    if (key === 'store.contact_email') return b.contactEmail;
    if (key.indexOf('store.') === 0) return b.storeName;
    return NF_SAMPLE[key];
  }
  // expand a dynamic block tag to safe HTML (the merchant never hand-codes loops)
  function nfBlock(tag, b) {
    const color = b.primaryColor || '#0066e6';
    const panel = (label, inner) =>
      '<div style="background:#f7f8fa;border-radius:12px;padding:20px 22px;margin:0 0 16px">' +
        (label ? '<div style="font-size:12px;font-weight:600;letter-spacing:.04em;color:#9aa3b2;margin-bottom:14px">' + label + '</div>' : '') + inner + '</div>';
    const itemsRows = (items) => items.map((it) => {
      const initial = esc(String(it.name || '·').trim().charAt(0));
      return '<div style="display:flex;align-items:center;gap:14px;padding:9px 0">' +
        '<div style="width:50px;height:50px;border-radius:10px;background:#eef2fb;color:' + color + ';font-weight:700;font-size:16px;display:flex;align-items:center;justify-content:center;flex:none">' + initial + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-size:14px;font-weight:600;color:#2a2f3a">' + esc(it.name) + '</div>' +
          '<div style="font-size:12.5px;color:#9aa3b2;margin-top:2px">' + esc(it.variant) + ' · Qty ' + it.qty + '</div></div>' +
        '<div style="font-size:14px;font-weight:600;color:#2a2f3a;white-space:nowrap">' + esc(it.price) + '</div>' +
      '</div>';
    }).join('');
    const totalRow = (label, val) => '<div style="display:flex;justify-content:space-between;padding:3px 0;font-size:13.5px;color:#6b7480"><span>' + label + '</span><span>' + val + '</span></div>';
    const nfUnbreakMoney = (value) => String(value || '').replace(/\s+/g, '\u00a0');
    const nfDiscountTag = '<svg aria-hidden="true" fill="none" width="13" height="13" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1.3"/></svg>';
    const shopifyProductDiscount = (label, amount) => '<div class="nf-email-product-discount">' + nfDiscountTag + '<span>' + esc(label) + (amount ? ' (' + esc(nfUnbreakMoney(amount)) + ')' : '') + '</span></div>';
    const shopifyItemsRows = (items, opts) => items.map((it) => {
      const showPrice = !(opts && opts.hidePrice);
      const discounts = showPrice ? (it.discounts || (it.discountCode ? [{ label: it.discountCode, amount: it.discountAmount }] : [])) : [];
      const subscription = it.subscription && !(opts && opts.hideSubscription)
        ? '<div class="nf-email-subscription"><span>Subscription</span><b>·</b><span>' + esc(it.subscription.cadence) + '</span></div>'
        : '';
      const componentRows = (it.children || []).map((child) =>
        '<div class="nf-email-bundle-component"><div class="nf-email-bundle-component-image" aria-hidden="true"></div><div class="nf-email-bundle-component-copy"><div class="nf-email-bundle-component-name"><span class="nf-email-included">Included</span><span class="nf-email-bundle-component-title">' + esc(child.name) + '&nbsp;&times;&nbsp;' + child.qty + '</span></div><div class="nf-email-bundle-component-variant">' + esc(child.variant) + '</div></div></div>'
      ).join('');
      const variant = it.variant
        ? '<div class="nf-email-product-variant">' + esc(it.variant) + '</div>'
        : '';
      const details = subscription + (discounts.length ? '<div class="nf-email-product-discounts">' + discounts.map((discount) => shopifyProductDiscount(discount.label, discount.amount)).join('') + '</div>' : '') + componentRows;
      return '<div class="nf-email-product-row' + (it.kind === 'bundle' ? ' is-bundle' : '') + '">' +
        '<div class="nf-email-product-image" aria-hidden="true"></div>' +
        '<div class="nf-email-product-copy">' +
          '<div class="nf-email-product-head"><div class="nf-email-product-title">' + (it.kind === 'bundle' ? '<span class="nf-email-bundle-badge i18n-skip">Bundle</span>' : '') + esc(it.name) + '&nbsp;&times;&nbsp;' + it.qty + '</div>' + variant + '</div>' +
          (details ? '<div class="nf-email-product-details">' + details + '</div>' : '') +
        '</div>' +
        (showPrice ? '<div class="nf-email-product-price">' + (it.originalPrice ? '<del>' + esc(it.originalPrice) + '</del>' : '') + '<span>' + esc(it.price) + '</span></div>' : '') +
      '</div>';
    }).join('');
    const shopifyTotalRow = (label, val, strong) => '<div class="nf-email-total-row' + (strong ? ' is-strong' : '') + '"><span>' + label + '</span><span>' + val + '</span></div>';
    const shopifyDiscountCode = (code, amount) => '<div class="nf-email-discount-code">' + nfDiscountTag + '<span>' + esc(code) + (amount ? ' (' + esc(nfUnbreakMoney(amount)) + ')' : '') + '</span></div>';
    const shopifyShippingRows = () => {
      const freeShipping = NF_SAMPLE['order.shipping_discount_code'];
      const shippingValue = freeShipping
        ? '<span class="nf-email-shipping-original">' + esc(NF_SAMPLE['order.shipping_original']) + '</span><strong>Free</strong>'
        : esc(NF_SAMPLE['order.shipping']);
      return shopifyTotalRow('Shipping', shippingValue) + (freeShipping ? shopifyDiscountCode(freeShipping, NF_SAMPLE['order.shipping_discount']) : '');
    };
    const shopifyTotalDiscount = () => NF_SAMPLE['order.total_discount']
      ? '<p class="nf-email-total-discount">You saved <span>' + esc(NF_SAMPLE['order.total_discount']) + '</span></p>'
      : '';
    const shopifyRefundTransactions = () => (NF_SAMPLE['refund.transactions'] || []).map((refund) =>
      '<div class="nf-email-refund-payment-row"><div><span>Refund</span><small>' + esc(refund.method || '') + '</small></div><strong>-' + esc(refund.amount || '') + '</strong></div>'
    ).join('');
    const addressLines = (value) => {
      const parts = String(value || '').split(/,\s*/).filter(Boolean);
      if (parts.length >= 5) {
        return esc(parts[0]) + '<br>' + esc(parts[1]) + '<br>' + esc(parts[2] + ', ' + parts[3]) + '<br>' + esc(parts[4]);
      }
      return parts.map((part) => esc(part)).join('<br>');
    };
    const infoBlock = (title, value) =>
      '<div class="nf-email-info-block"><div class="nf-email-info-title">' + title + '</div><div class="nf-email-info-value">' + value + '</div></div>';
    const customerInfo = () =>
      '<section class="nf-email-section nf-email-customer"><div class="nf-email-section-inner">' +
        '<h3>Customer information</h3>' +
        '<div class="nf-email-customer-grid">' +
          infoBlock('Shipping address', addressLines(NF_SAMPLE['order.shipping_address'])) +
          infoBlock('Billing address', addressLines(NF_SAMPLE['order.billing_address'])) +
          infoBlock('Payment', '<span class="nf-email-payment-brand">' + NF_SAMPLE['order.payment_brand'] + '</span>' + NF_SAMPLE['order.payment_method']) +
          infoBlock('Shipping method', esc(NF_SAMPLE['order.shipping_method'])) +
        '</div>' +
      '</div></section>';
    if (tag === 'block.cta_button')
      return '<div class="nf-email-actions">' +
        '<a href="' + (nfPreviewEvent === 'abandoned_checkout' ? esc(NF_SAMPLE['checkout.recovery_url']) : '#') + '" class="nf-email-button" style="background:' + color + '">' + (nfPreviewEvent === 'abandoned_checkout' ? 'Items in your cart' : 'View your order') + '</a>' +
        '<span class="nf-email-action-or">or</span><a href="#" class="nf-email-store-link" style="color:' + color + '">Visit our store</a></div>';
    if (tag === 'block.tracking')
      return panel('Tracking number · ' + NF_SAMPLE['shipment.carrier'],
        '<div style="font-size:18px;font-weight:700;color:#1f2430;letter-spacing:.02em;margin-bottom:16px">' + NF_SAMPLE['shipment.tracking_number'] + '</div>' +
        '<a href="#" style="display:inline-block;background:' + color + ';color:#fff;font-size:14px;font-weight:600;text-decoration:none;padding:11px 22px;border-radius:8px">Track package</a>');
    if (tag === 'block.refund_summary')
      return '<section class="nf-email-section nf-email-summary nf-email-refund-summary"><div class="nf-email-section-inner">' +
        '<h3>Order summary</h3><div class="nf-email-product-list">' + shopifyItemsRows(NF_ITEMS) + '</div>' +
        '<div class="nf-email-totals">' +
          shopifyTotalRow('Subtotal', NF_SAMPLE['order.subtotal']) + shopifyTotalRow('Order discount', NF_SAMPLE['order.discount']) +
          shopifyDiscountCode(NF_SAMPLE['order.discount_code'], NF_SAMPLE['order.discount']) +
          shopifyShippingRows() + shopifyTotalRow('Taxes', NF_SAMPLE['order.tax']) +
        '</div><div class="nf-email-total-divider">' + shopifyTotalRow('Total', NF_SAMPLE['order.total'], true) +
          '<div class="nf-email-total-paid">' + shopifyTotalRow('Total paid', NF_SAMPLE['order.total_paid'], true) + '</div>' + shopifyTotalDiscount() + '</div>' +
        '<div class="nf-email-refund-payments"><div class="nf-email-refund-payment-row"><div><span>Visa</span><small>ending in 4242</small></div><strong>' + NF_SAMPLE['order.total'] + '</strong></div>' +
          shopifyRefundTransactions() + '</div>' +
      '</div></section>';
    if (tag === 'block.order_summary' && nfPreviewEvent === 'abandoned_checkout')
      return '<section class="nf-email-section nf-email-summary is-abandoned"><div class="nf-email-section-inner">' +
        '<h3>Complete your purchase</h3><div class="nf-email-product-list">' + shopifyItemsRows(NF_ITEMS, { hidePrice: true, hideSubscription: true }) + '</div></div></section>';
    if (tag === 'block.order_summary')
      return '<section class="nf-email-section nf-email-summary"><div class="nf-email-section-inner">' +
        '<h3>Order summary</h3><div class="nf-email-product-list">' + shopifyItemsRows(NF_ITEMS) + '</div>' +
        '<div class="nf-email-totals">' +
          shopifyTotalRow('Subtotal', NF_SAMPLE['order.subtotal']) + shopifyTotalRow('Order discount', NF_SAMPLE['order.discount']) +
          shopifyDiscountCode(NF_SAMPLE['order.discount_code'], NF_SAMPLE['order.discount']) +
          shopifyShippingRows() + shopifyTotalRow('Taxes', NF_SAMPLE['order.tax']) +
        '</div><div class="nf-email-total-divider">' + shopifyTotalRow('Total', NF_SAMPLE['order.total'], true) +
          '<div class="nf-email-total-paid">' + shopifyTotalRow('Total paid', NF_SAMPLE['order.total_paid'], true) + '</div>' + shopifyTotalDiscount() + '</div></div></section>';
    if (tag === 'block.invoice')
      return '<div class="nf-email-invoice"><div><div class="nf-email-info-title">Invoice</div><div class="nf-email-invoice-meta">#' + esc(NF_SAMPLE['order.number']) + ' · PDF</div></div><a href="' + esc(NF_SAMPLE['order.invoice_url']) + '" style="color:' + color + '">Download PDF</a></div>';
    if (tag === 'block.shipping_address')
      return panel('Shipping address', '<div style="font-size:14px;color:#5a6473;line-height:1.7">' + esc(NF_SAMPLE['order.shipping_address']) + '</div>');
    if (tag === 'block.customer_information') return customerInfo();
    if (tag === 'block.line_items') return itemsRows(NF_ITEMS);
    if (tag === 'block.shipment_items') return panel('Items in this shipment', itemsRows(NF_ITEMS));
    return '';
  }
  // expand a body string (blocks first, then scalar tags) -> preview HTML
  function nfExpand(body, b) {
    return String(body || '')
      .replace(/\{\{\s*(block\.[a-z_]+)\s*\}\}/gi, (m, t) => nfBlock(t.trim(), b))
      .replace(/\{\{\s*([a-z0-9_.]+)\s*\}\}/gi, (m, k) => { const v = nfResolve(k.trim(), b); return v != null ? esc(v) : '<span class="nf-unktag">{{' + esc(k.trim()) + '}}</span>'; });
  }
  // expand inline text (subject / preheader) -> plain text
  function nfText(str, b) {
    return String(str || '').replace(/\{\{\s*([a-z0-9_.]+)\s*\}\}/gi, (m, k) => { const v = nfResolve(k.trim(), b); return v != null ? v : ''; });
  }

  // the rendered email card (device = 'desktop' | 'mobile')
  function nfCardHtml(b, st) {
    nfPreviewEvent = st.eventCode || '';
    const color = b.primaryColor || '#0066e6';
    const mobile = st.device === 'mobile';
    const width = mobile ? 360 : 600;
    const orderNumber = st.eventCode === 'abandoned_checkout' ? '' : '<div class="nf-email-order-number">Order #' + esc(NF_SAMPLE['order.number']) + '</div>';
    return '<div class="email-card' + (mobile ? ' is-mobile' : '') + (st.eventCode === 'checkout_refunded' ? ' is-refund' : '') + '" style="width:' + width + 'px">' +
      '<div class="nf-email-header"><div class="nf-email-inner"><a href="#" class="nf-email-shop-name">' + esc(b.storeName || 'Your store') + '</a>' + orderNumber + '</div></div>' +
      '<div class="nf-email-body">' + nfExpand(st.body, b) + '</div>' +
      '<div class="nf-email-footer"><div class="nf-email-inner">If you have any questions, reply to this email or contact us at <a href="mailto:' + esc(nfReplyToAddress()) + '" style="color:' + color + '">' + esc(nfReplyToAddress()) + '</a></div></div>' +
    '</div>';
  }

  // read the live form values for the preview
  function nfReadForm(ev) {
    const g = (id) => { const el = root.querySelector('#' + id); return el ? el.value : ''; };
    return {
      device: notifDevice,
      fromName: D.notifications.sender.profile.fromName,
      fromEmail: nfSenderAddress(),
      eventCode: ev.code,
      subject: g('nf-subject') || ev.config.subject,
      preheader: g('nf-preheader') || ev.config.preheader,
      body: nfSanitizeTemplate(ev, g('nf-template') || ev.config.template || nfTemplateSource(ev, ev.config.headline, ev.config.copy)),
    };
  }
  function nfUpdatePreview(ev) {
    const b = D.notifications.brand;
    const st = nfReadForm(ev);
    const inbox = root.querySelector('#nf-inbox');
    if (inbox) inbox.innerHTML = '<span class="l">Subject:</span><span class="v">' + esc(nfText(st.subject, b)) + '</span>';
    const stage = root.querySelector('#nf-stage');
    if (stage) { stage.innerHTML = nfCardHtml(b, st); nfFit(); }
  }
  // scale the email card to fit the preview stage width (keeps a faithful layout)
  function nfFit() {
    try {
      const stage = root.querySelector('#nf-stage'); const card = stage && stage.querySelector('.email-card');
      if (!card) return;
      card.style.transform = 'none';
      const avail = stage.clientWidth - 24, w = card.offsetWidth;
      const s = Math.min(1, avail / w);
      card.style.transformOrigin = 'top center';
      card.style.transform = 'scale(' + s + ')';
      stage.style.height = (card.offsetHeight * s + 36) + 'px';
    } catch (e) {}
  }
  function renderNotifications() {
    if (notifSub === 'sender-domain') return renderEmailSendingDomains();
    if (notifSub === 'sender') return renderNotifSender();
    if (notifSub) { const f = nfFindEvent(notifSub); if (f && !f.group.locked) return renderNotifEditor(f.ev); notifSub = null; }
    return renderNotifList();
  }

  function renderNotifList() {
    const n = D.notifications;
    const sender = n.sender, activeDomain = nfActiveDomain(), senderDomain = nfSenderDomain(), senderAddress = nfSenderAddress();
    const senderStatus = activeDomain
      ? activeDomain.default
        ? '<span class="pill pill-gray"><span class="dot"></span>BestCheckout default</span>'
        : '<span class="pill pill-green"><span class="dot"></span>Verified</span>'
      : '<span class="pill pill-gray"><span class="dot"></span>Not verified</span>';
    const senderDescription = activeDomain
      ? activeDomain.default
        ? '<span>Platform-managed sender domain</span> ' + esc(activeDomain.domain) + ' · <span>Customer emails can send through this default domain.</span>'
        : '<span>Reply-to</span> ' + esc(nfReplyToAddress()) + ' · <span>Verified sending domain</span> ' + esc(activeDomain.domain)
      : '<span>BestCheckout default sender domain</span> ' + esc(senderDomain ? senderDomain.domain : '') + ' · <span>Customer emails stay off until a sender domain is verified.</span>';
    const groupsHtml = n.groups.map((g) => {
      const rows = g.events.map((ev) => {
        if (g.locked) {
          return '<div class="nf-row locked">' +
            '<span class="nf-ico">' + I.globe + '</span>' +
            '<div class="nf-main"><div class="nf-name">' + esc(ev.name) + '</div><div class="nf-desc">' + esc(ev.desc) + '</div></div>' +
            '<div class="nf-right"><span class="pill pill-gray">Coming soon</span></div></div>';
        }
        const c = ev.config;
        return '<div class="nf-row" data-edit="' + ev.code + '">' +
          '<span class="nf-ico">' + I.globe + '</span>' +
          '<div class="nf-main"><div class="nf-name">' + esc(ev.name) + '</div>' +
            '<div class="nf-desc">' + esc(nfEventDesc(ev)) + '</div></div>' +
          '<div class="nf-right">' + nfStatusPill(c) + nfSwitch(c.enabled, ev.code) + '<span class="nf-chev">' + I.chevR + '</span></div>' +
        '</div>';
      }).join('');
      return '<div class="nf-group">' +
        '<div class="nf-group-h">' + esc(g.label) + (g.locked ? '<span class="nf-soon">Roadmap</span>' : '') + '</div>' +
        (g.note ? '<div class="muted" style="font-size:12.5px;margin:0 2px 8px">' + esc(g.note) + '</div>' : '') +
        '<div class="nf-list">' + rows + '</div></div>';
    }).join('');

    paint(
      '<style>' + NOTIF_STYLES + '</style>' +
      pageHead('Notifications', 'Manage the transactional messages your store sends automatically.') +
      '<div class="nf-sender-card mb-4">' +
        '<div class="nf-sender-ico">' + I.globe + '</div>' +
        '<div class="nf-main"><div class="nf-name">Sender identity ' + senderStatus + '</div>' +
          '<div class="nf-sender-address">' + esc(sender.profile.fromName) + ' &lt;' + esc(senderAddress) + '&gt;</div>' +
          '<div class="nf-desc">' + senderDescription + '</div></div>' +
        '<button class="btn btn-default" data-sender-open>Manage sender identity</button>' +
      '</div>' +
      groupsHtml,
      false
    );

    root.querySelectorAll('[data-nf-toggle]').forEach((el) => el.onclick = (e) => {
      e.stopPropagation();
      const f = nfFindEvent(el.getAttribute('data-nf-toggle')); if (!f) return;
      const c = f.ev.config;
      if (!c.enabled && !nfActiveDomain()) return toast('Verify a sender domain before enabling email notifications.');
      c.enabled = !c.enabled;
      if (f.ev.delivery) f.ev.delivery.autoSend = c.enabled;
      toast(c.enabled ? f.ev.name + ' turned on' : f.ev.name + ' turned off');
      renderNotifList();
    });
    root.querySelectorAll('[data-edit]').forEach((el) => el.onclick = () => { notifEditorMode = 'preview'; location.hash = '#/settings/notifications/' + encodeURIComponent(el.getAttribute('data-edit')); });
    const senderOpen = root.querySelector('[data-sender-open]');
    if (senderOpen) senderOpen.onclick = () => { location.hash = '#/settings/notifications/sender'; };
  }

  function renderNotifSender() {
    const n = D.notifications, sender = n.sender, profile = sender.profile, active = nfActiveDomain();
    const tx = (text) => window.I18N && typeof window.I18N.t === 'function' ? window.I18N.t(text) : text;
    const domainRows = sender.domains.map((d) => {
      const isActive = d.id === sender.activeDomainId;
      const isDefault = !!d.default;
      const needsDns = !isDefault && d.status !== 'verified';
      const status = isDefault
        ? '<span class="pill pill-gray"><span class="dot"></span>BestCheckout default</span>'
        : d.status === 'verified'
          ? '<span class="pill pill-green"><span class="dot"></span>Verified</span>'
          : '<span class="pill pill-gray"><span class="dot"></span>Not verified</span>';
      const primaryAction = isActive
        ? ''
        : d.status === 'verified'
          ? '<button class="btn btn-default" data-domain-active="' + esc(d.id) + '">Use as active</button>'
          : isDefault
            ? '<span class="nf-pending">Customer emails can send through this default domain.</span>'
          : '<span class="nf-pending">Waiting for sender-domain verification</span>';
      const domainSummary = isDefault
        ? 'Platform-managed sender domain'
        : d.status === 'verified'
          ? 'Verified sending domain'
          : 'Waiting for sender-domain verification';
      const senderAddress = isActive ? nfSenderAddress() : '—';
      const senderNote = isActive ? 'Used for transactional email' : 'Available after activation';
      const statusValue = isActive
        ? '<span class="pill pill-green"><span class="dot"></span>Active sender domain</span>'
        : primaryAction;
      const statusNote = isActive
        ? 'Used for transactional email'
        : d.status === 'verified'
          ? 'Ready to use as active sender domain'
          : 'Waiting for sender-domain verification';
      const dnsRows = needsDns ? (d.records || []).map((r) =>
        '<div class="nf-dns-row nf-dns-inline"><div class="nf-dns-cell">' + esc(r.type) + '</div><div class="nf-dns-cell nf-mono">' + esc(r.host) + '</div><div class="nf-dns-cell nf-mono">' + esc(r.value) + '</div><div class="nf-dns-cell nf-dns-copy-cell"><button class="nf-dns-copy" data-copy-dns-record="' + esc(r.type + ' ' + r.host + ' ' + r.value) + '">Copy</button></div></div>'
      ).join('') : '';
      const dnsGuide = needsDns
        ? '<div class="nf-domain-dns"><div class="nf-dns-guide">Add these DNS records at your DNS provider. Verification will continue automatically after the records are found.</div><div class="nf-dns-table"><div class="nf-dns-row nf-dns-head nf-dns-inline nf-dns-inline-head"><div class="nf-dns-cell">Type</div><div class="nf-dns-cell">Host</div><div class="nf-dns-cell">Value</div><div class="nf-dns-cell"></div></div>' + dnsRows + '</div></div>'
        : '';
      const actions = isActive || isDefault ? '' : '<button class="btn btn-default" data-domain-remove="' + esc(d.id) + '">Remove</button>';
      return '<div class="nf-domain-row' + (needsDns ? ' has-dns' : '') + '">' +
        '<div class="nf-domain-main">' +
          '<div class="nf-domain-header"><div class="nf-domain-field-label">Sending domain</div><div class="nf-domain-value">' + esc(d.domain) + ' ' + status + '</div><div class="nf-domain-cell-hint">' + domainSummary + '</div></div>' +
          '<div class="nf-domain-facts">' +
            '<div class="nf-domain-cell"><div class="nf-domain-field-label">Sender address</div><div class="nf-domain-value nf-domain-address">' + esc(senderAddress) + '</div><div class="nf-domain-cell-hint">' + senderNote + '</div></div>' +
            '<div class="nf-domain-cell nf-domain-status"><div class="nf-domain-field-label">Status</div><div class="nf-domain-status-value">' + statusValue + '</div><div class="nf-domain-cell-hint">' + statusNote + '</div>' + (actions ? '<div class="nf-domain-actions">' + actions + '</div>' : '') + '</div>' +
          '</div>' +
        '</div>' + dnsGuide + '</div>';
    }).join('');
    const input = (label, id, value, hint, placeholder, readOnly) =>
      '<div style="margin-bottom:14px"><label class="nf-label" for="' + id + '">' + label + '</label>' +
      '<input class="input" id="' + id + '" value="' + esc(value || '') + '"' + (placeholder ? ' placeholder="' + esc(placeholder) + '"' : '') + (readOnly ? ' readonly aria-readonly="true"' : '') + ' style="width:100%" />' +
      (hint ? '<div class="nf-hint">' + hint + '</div>' : '') + '</div>';
    const defaultDomain = sender.domains.find((d) => d.default) || null;
    const brandedDomain = sender.domains.find((d) => !d.default) || null;
    const senderAddressFor = (d) => ((d && d.default ? sender.platformLocalPart : profile.localPart) || sender.platformLocalPart) + '@' + (d ? d.domain : '');
    const defaultDomainCard = defaultDomain
      ? '<article class="nf-sender-domain-card is-default"><div class="nf-sender-domain-card-head"><span class="nf-sender-domain-icon">' + I.globe + '</span><div class="nf-sender-domain-card-main"><div class="nf-sender-domain-card-title">Store default sending domain</div><div class="nf-sender-domain-card-address">' + esc(senderAddressFor(defaultDomain)) + '</div></div><span class="pill pill-gray"><span class="dot"></span>BestCheckout default</span></div><p class="nf-sender-domain-card-copy">This domain is created for your store and is ready to send transactional email.</p></article>'
      : '';
    const brandedStatus = !brandedDomain
      ? ''
      : brandedDomain.status === 'verified'
        ? '<span class="pill pill-green"><span class="dot"></span>' + tx('Active sender domain') + '</span>'
        : brandedDomain.status === 'dns_error'
          ? '<span class="pill pill-red"><span class="dot"></span>DNS error</span>'
          : '<span class="pill pill-orange"><span class="dot"></span>Pending verification</span>';
    const brandedCopy = !brandedDomain
      ? 'Use your own domain to make your sender easier for customers to recognize. When it is verified, it replaces the default sender automatically.'
      : brandedDomain.status === 'verified'
        ? 'This domain is used automatically for transactional email.'
        : brandedDomain.status === 'dns_error'
          ? 'Correct the DNS records, then verify again.'
          : 'Add the DNS records to complete verification.';
    const brandedDomainControls = brandedDomain
      ? '<div class="nf-sender-domain-card-controls">' + brandedStatus + '<button type="button" class="nf-sender-domain-remove" data-remove-sending-domain="' + esc(brandedDomain.id) + '">' + tx('Delete') + '</button></div>'
      : '';
    const brandedDomainCard = '<article class="nf-sender-domain-card is-branded' + (brandedDomain ? ' has-domain' : '') + '"><div class="nf-sender-domain-card-head"><span class="nf-sender-domain-icon is-branded">' + I.globe + '</span><div class="nf-sender-domain-card-main"><div class="nf-sender-domain-card-title">' + (brandedDomain ? 'Branded sending domain' : 'Add branded sending domain') + '</div>' + (brandedDomain ? '<div class="nf-sender-domain-card-address">' + esc(senderAddressFor(brandedDomain)) + '</div>' : '<p class="nf-sender-domain-card-copy is-inline">' + brandedCopy + '</p>') + '</div>' + brandedDomainControls + '</div>' + (brandedDomain ? '<p class="nf-sender-domain-card-copy">' + brandedCopy + '</p>' : '') + (brandedDomain ? '' : '<div class="nf-sender-domain-card-actions"><button class="btn btn-primary" data-manage-sending-domain>Add branded sending domain</button></div>') + '</article>';
    const brandedDomainSetup = brandedDomain && brandedDomain.status !== 'verified'
      ? (function () {
          const records = brandedDomain.records || [];
          const recordsList = records.map((record) =>
            '<div class="nf-email-dns-row"><code>' + esc(record.type) + '</code><code>' + esc(record.host) + '</code><code>' + esc(record.value) + '</code><button class="nf-dns-copy" data-copy-sender-dns="' + esc(record.type + ' ' + record.host + ' ' + record.value) + '">' + tx('Copy') + '</button></div>'
          ).join('');
          const verificationError = (source) => brandedDomain.status === 'dns_error' && brandedDomain.lastVerificationSource === source
            ? '<div class="nf-email-verification-error" role="alert">' + I.info + '<div><strong>' + tx('DNS verification failed.') + '</strong><span>' + tx('We could not find the DNS records. Review them, then try again.') + '</span></div></div>'
            : '';
          const recordsPanel = sender.emailDnsGuideOpen
            ? '<div class="nf-email-dns-records"><div class="nf-email-dns-records-title">' + tx('Verification records') + '</div>' + recordsList + '</div><div class="nf-email-setup-actions"><button class="btn btn-default" data-email-hide-dns>' + tx('Hide DNS records') + '</button><button class="btn btn-primary" data-email-check-domain="' + esc(brandedDomain.id) + '" data-email-check-source="manual">' + tx('Check verification') + '</button></div>' + verificationError('manual')
            : '<button class="btn btn-gray" data-email-show-dns>' + tx('View DNS records') + '</button>';
          const providerList = '<div class="nf-email-provider-list"><span>GoDaddy</span><span>Cloudflare</span><span>Namecheap</span></div>';
          const automaticAction = brandedDomain.dnsManagedByBestShopio
            ? '<div class="nf-email-setup-connected">' + I.check + '<span>' + tx('DNS provider connected') + '</span></div><button class="btn btn-primary" data-email-check-domain="' + esc(brandedDomain.id) + '" data-email-check-source="automatic">' + tx('Check verification') + '</button>' + verificationError('automatic')
            : providerList + '<button class="btn btn-primary" data-email-auto-dns="' + esc(brandedDomain.id) + '">' + tx('Connect DNS provider') + '</button>';
          return '<section class="nf-email-domain-setup" data-sender-domain-setup><div class="nf-email-domain-setup-head"><div><div class="nf-email-domain-setup-title">' + tx('Set up your sending domain') + '</div><div class="nf-email-domain-setup-copy">' + esc(brandedDomain.domain) + '</div></div></div><div class="nf-email-setup-grid"><article class="nf-email-setup-path is-primary"><div class="nf-email-setup-path-head"><span class="nf-email-setup-icon">' + I.globe + '</span><div><strong>' + tx('Automatic setup') + '</strong><small>' + tx('Recommended · no records to copy') + '</small></div><span class="nf-email-setup-recommended">' + tx('Recommended') + '</span></div><p>' + tx('Connect a supported DNS provider and BestCheckout adds the verification records automatically.') + '</p><div class="nf-email-setup-path-action">' + automaticAction + '</div></article><article class="nf-email-setup-path"><div class="nf-email-setup-path-head"><span class="nf-email-setup-icon is-muted">' + I.info + '</span><div><strong>' + tx('Manual setup') + '</strong><small>' + tx('For another DNS provider') + '</small></div></div><p>' + tx('Add the CNAME and TXT records yourself. We’ll verify the domain after the records are found.') + '</p><div class="nf-email-setup-path-action">' + recordsPanel + '</div></article></div></section>';
        })()
      : '';
    const brandedDomainFlow = '<div class="nf-branded-domain-flow">' + brandedDomainCard + brandedDomainSetup + '</div>';

    paint(
      '<style>' + NOTIF_STYLES + '</style>' +
      '<div class="nf-list-shell"><div class="flex items-center gap-3 mb-4"><button class="back-btn" data-back title="Back">' + I.chevL + '</button>' +
        '<div><div class="page-title" style="font-size:18px">Sender identity</div><div class="muted" style="font-size:12.5px;margin-top:2px">Configure the sender name and reply-to address customers see on your emails.</div></div></div>' +
      '<div class="nf-sender-layout">' +
        '<div class="panel card-pad"><div class="nf-section-title">From identity</div>' +
          input('From name', 'nf-sender-name', profile.fromName, 'Shown in the customer inbox for every transactional message.') +
          input('Sender address', 'nf-sender-local', active && active.default ? nfSenderAddress() : profile.localPart, active ? (active.default ? 'BestCheckout provisions this address for your store. Switch to a verified custom domain to edit the address prefix.' : 'The address uses the active verified domain: @' + esc(active.domain) + '.') : 'This address will be ready after the sender domain is verified.', '', !!(active && active.default)) +
          input('Reply-to', 'nf-sender-reply', profile.replyTo, 'Leave blank to use your store service email.', n.brand.contactEmail) +
          '<button class="btn btn-primary" data-sender-save>Save sender identity</button></div>' +
        '<section class="nf-sender-domain-section"><div class="nf-section-title">Sending domain</div>' +
          defaultDomainCard + brandedDomainFlow +
        '</section>' +
      '</div></div>',
      false
    );

    root.querySelector('[data-back]').onclick = () => { location.hash = '#/settings/notifications'; };
    root.querySelector('[data-sender-save]').onclick = () => {
      const get = (id) => (root.querySelector('#' + id).value || '').trim();
      const name = get('nf-sender-name'), rawLocalPart = get('nf-sender-local'), replyTo = get('nf-sender-reply');
      const localPart = active && active.default
        ? sender.platformLocalPart
        : rawLocalPart.replace(/[^a-z0-9._+-]/gi, '').toLowerCase();
      if (!name || !localPart) return toast('Complete the sender identity fields');
      profile.fromName = name;
      profile.localPart = localPart;
      profile.replyTo = replyTo;
      toast('Sender identity saved');
      if (window.SettingsChrome) window.SettingsChrome.setDirty(false);
      renderNotifSender();
    };
    const manageSendingDomain = root.querySelector('[data-manage-sending-domain]');
    if (manageSendingDomain) manageSendingDomain.onclick = () => openEmailSendingDomainModal(renderNotifSender);
    root.querySelectorAll('[data-remove-sending-domain]').forEach((button) => {
      button.onclick = () => {
        const domain = sender.domains.find((item) => item.id === button.getAttribute('data-remove-sending-domain'));
        if (!domain || domain.default) return;
        modal({
          title: tx('Remove this sending domain?'),
          width: 440,
          okText: tx('Remove'),
          danger: true,
          body: '<div class="muted" style="font-size:13px;line-height:1.6"><b>' + esc(domain.domain) + '</b><br/>' + tx('Removing this domain cancels its verification. You can add a different domain afterwards.') + '</div>',
          onOk: (_, close) => {
            sender.domains = sender.domains.filter((item) => item.id !== domain.id);
            if (sender.activeDomainId === domain.id) sender.activeDomainId = (sender.domains.find((item) => item.default) || {}).id || '';
            sender.emailDnsGuideOpen = false;
            close();
            toast(tx('Sending domain removed'));
            renderNotifSender();
          },
        });
      };
    });
    root.querySelectorAll('[data-email-auto-dns]').forEach((button) => {
      button.onclick = () => openEmailDnsProviderModal(button.getAttribute('data-email-auto-dns'));
    });
    root.querySelectorAll('[data-email-show-dns]').forEach((button) => {
      button.onclick = () => { sender.emailDnsGuideOpen = true; renderNotifSender(); };
    });
    root.querySelectorAll('[data-email-hide-dns]').forEach((button) => {
      button.onclick = () => { sender.emailDnsGuideOpen = false; renderNotifSender(); };
    });
    root.querySelectorAll('[data-copy-sender-dns]').forEach((button) => {
      button.onclick = () => {
        const value = button.getAttribute('data-copy-sender-dns') || '';
        try { navigator.clipboard.writeText(value); } catch (e) {}
        toast('DNS record copied');
      };
    });
    root.querySelectorAll('[data-email-check-domain]').forEach((button) => {
      button.onclick = () => {
        const domain = sender.domains.find((d) => d.id === button.getAttribute('data-email-check-domain'));
        if (!domain) return;
        const source = button.getAttribute('data-email-check-source') || 'manual';
        domain.lastVerificationSource = source;
        domain.verificationAttempt = (domain.verificationAttempt || 0) + 1;
        if (domain.verificationAttempt === 1) {
          domain.status = 'dns_error';
          sender.emailDnsGuideOpen = source === 'manual';
          toast(tx('DNS records were not found. Correct them, then check again.'));
          renderNotifSender();
          return;
        }
        domain.status = 'verified';
        sender.activeDomainId = domain.id;
        sender.emailDnsGuideOpen = false;
        toast(tx('Sending domain verified and activated'));
        renderNotifSender();
      };
    });
  }

  function nfAbandonedTimingCopy(ev) {
    const minutes = (D.order && D.order.abandonThresholdMinutes) || 10;
    const hours = Number((ev && ev.delivery && ev.delivery.sendAfterHours) || 10);
    const unit = hours === 1 ? 'hour' : 'hours';
    return 'A checkout is marked abandoned about ' + minutes + ' minutes after an email is left. The reminder email is sent ' + hours + ' ' + unit + ' after that.';
  }

  function nfEventDesc(ev) {
    return ev && ev.code === 'abandoned_checkout' ? nfAbandonedTimingCopy(ev) : (ev && ev.desc) || '';
  }

  function nfAbandonedDeliveryCard(ev) {
    const d = ev.delivery || { autoSend: true, audience: 'anyone', sendAfterHours: 10 };
    const radio = (name, value, checked, label) =>
      '<label style="display:flex;align-items:flex-start;gap:8px;margin:8px 0;font-size:13.5px;color:var(--ink);cursor:pointer"><input type="radio" name="' + name + '" value="' + value + '"' + (checked ? ' checked' : '') + ' style="margin-top:2px" /><span>' + label + '</span></label>';
    const hours = [
      [1, '1 hour'],
      [6, '6 hours'],
      [10, '10 hours (recommended)'],
      [24, '24 hours'],
    ];
    return '<section class="panel card-pad" style="margin-bottom:16px">' +
      '<div style="font-size:13px;font-weight:650;color:var(--ink)">Send after</div>' +
      hours.map((pair) => radio('ac-delay', String(pair[0]), Number(d.sendAfterHours) === pair[0], pair[1])).join('') +
      '<div class="muted" id="nf-ac-timing" style="font-size:12.5px;line-height:1.5;margin-top:8px">' + esc(nfAbandonedTimingCopy(ev)) + '</div>' +
    '</section>';
  }

  function nfWireAbandonedDelivery(ev) {
    if (ev.code !== 'abandoned_checkout') return;
    const d = ev.delivery || (ev.delivery = { autoSend: true, audience: 'anyone', sendAfterHours: 10 });
    root.querySelectorAll('[name="ac-delay"]').forEach((el) => { el.onchange = () => {
      d.sendAfterHours = Number(el.value);
      const hint = root.querySelector('#nf-ac-timing');
      if (hint) {
        hint.textContent = nfAbandonedTimingCopy(ev);
        if (window.I18N && window.I18N.apply) window.I18N.apply(hint);
      }
      nfSyncEditorDirty(ev);
    }; });
  }

  function nfSnap(ev) {
    const c = ev.config || {};
    const d = ev.delivery;
    return {
      code: ev.code,
      subject: c.subject || '',
      template: c.template || '',
      preheader: c.preheader || '',
      headline: c.headline || '',
      copy: c.copy || '',
      delivery: d ? { autoSend: !!d.autoSend, audience: d.audience || 'anyone', sendAfterHours: Number(d.sendAfterHours || 10) } : null,
    };
  }

  function nfSnapEqual(a, b) {
    if (!a || !b) return false;
    return a.subject === b.subject && a.template === b.template && a.preheader === b.preheader
      && a.headline === b.headline && a.copy === b.copy
      && JSON.stringify(a.delivery) === JSON.stringify(b.delivery);
  }

  function nfApplySnap(ev, snap) {
    const c = ev.config;
    c.subject = snap.subject;
    c.template = snap.template;
    c.preheader = snap.preheader;
    c.headline = snap.headline;
    c.copy = snap.copy;
    if (snap.delivery && ev.delivery) Object.assign(ev.delivery, snap.delivery);
  }

  function nfRememberBaseline(ev) {
    if (!nfBaseline || nfBaseline.code !== ev.code) nfBaseline = nfSnap(ev);
  }

  function nfEditorDirty(ev) {
    return !!(nfBaseline && nfBaseline.code === ev.code && !nfSnapEqual(nfSnap(ev), nfBaseline));
  }

  function nfSyncEditorDirty(ev) {
    if (window.UI && window.UI.setUnsavedBar) window.UI.setUnsavedBar(root, nfEditorDirty(ev));
  }

  function nfRevertBaseline() {
    if (!nfBaseline) return;
    const found = nfFindEvent(nfBaseline.code);
    if (found && !nfSnapEqual(nfSnap(found.ev), nfBaseline)) nfApplySnap(found.ev, nfBaseline);
    nfBaseline = null;
    if (window.UI && window.UI.setUnsavedBar) window.UI.setUnsavedBar(document, false);
  }

  function renderNotifEditor(ev) {
    nfRememberBaseline(ev);
    const c = ev.config;
    const isCode = notifEditorMode === 'code';
    const source = nfSanitizeTemplate(ev, c.template || nfTemplateSource(ev, c.headline, c.copy));
    const tx = (text) => window.I18N && typeof window.I18N.t === 'function' ? window.I18N.t(text) : text;
    const editLabel = tx('Edit code');
    const crumbs = isCode ? editLabel : tx(ev.name);
    const actions = isCode
      ? '<button class="btn btn-primary" data-preview>Preview</button>'
      : '<button class="btn btn-default" data-test>' + tx('Send test') + '</button><button class="btn btn-primary" data-code>Edit code</button>';
    const preview =
      '<section class="nf-shop-preview"><div class="nf-pv-head"><div class="nf-pv-title">Preview</div>' +
        '<div class="nf-seg"><button data-dev="desktop" class="' + (notifDevice === 'desktop' ? 'on' : '') + '">Desktop</button><button data-dev="mobile" class="' + (notifDevice === 'mobile' ? 'on' : '') + '">Mobile</button></div></div>' +
        '<div class="nf-inbox" id="nf-inbox"></div><div class="nf-stage" id="nf-stage"></div></section>';
    const variablePanel = isCode ? nfVariablePanel(ev) : '';
    const code =
      '<section class="nf-code-page"><div class="nf-code-card"><div class="nf-code-card-title">Preview</div><label class="nf-label" for="nf-subject">Email subject</label><input class="input" id="nf-subject" value="' + esc(c.subject || '') + '" style="width:100%;margin:7px 0 16px" />' +
        '<label class="nf-label" for="nf-template">Email body (HTML)</label><div class="nf-code-wrap"><div class="nf-code-gutter" aria-hidden="true">1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9<br>10<br>11<br>12<br>13<br>14<br>15<br>16</div><textarea id="nf-template" class="nf-code" spellcheck="false" wrap="soft">' + esc(source) + '</textarea></div><div class="nf-hint" style="margin-top:10px">Use Preview to check the rendered email.</div></div>' +
      '<div class="nf-code-notice"><div class="nf-code-notice-title">Template variables</div><div>You can use supported customer, order, and store variables in this template. Order, tracking, invoice, and address blocks are rendered safely when the email is sent.</div></div>' +
      variablePanel +
      '</section>';

    const deliveryCard = (!isCode && ev.code === 'abandoned_checkout') ? nfAbandonedDeliveryCard(ev) : '';
    const unsaved = window.UI && window.UI.unsavedBar ? window.UI.unsavedBar({ show: false, saveLabel: 'Update', saveAct: 'nf-update', discardAct: 'nf-discard' }) : '';
    paint(unsaved + '<style>' + NOTIF_STYLES + '</style><div class="nf-shop-shell">' +
      '<div class="nf-shop-head"><div class="flex items-center gap-3"><button class="back-btn" data-back title="Back">' + I.chevL + '</button><div class="nf-crumb">' + crumbs + '</div></div><div class="flex items-center gap-2">' + actions + '</div></div>' +
      deliveryCard +
      (isCode ? code : preview) + '</div>', false);

    if (!isCode) { nfUpdatePreview(ev); setTimeout(nfFit, 0); }
    root.querySelector('[data-back]').onclick = () => {
      if (isCode) {
        nfSaveFromForm(ev);
        location.hash = nfEditorPath(ev.code, 'preview');
        return;
      }
      if (nfEditorDirty(ev)) { toast('You have unsaved changes'); return; }
      location.hash = '#/settings/notifications';
    };
    root.querySelector('[data-act="nf-discard"]')?.addEventListener('click', () => {
      if (nfBaseline) nfApplySnap(ev, nfBaseline);
      renderNotifEditor(ev);
      toast('Changes discarded');
    });
    root.querySelector('[data-act="nf-update"]')?.addEventListener('click', () => {
      nfSaveFromForm(ev);
      nfBaseline = nfSnap(ev);
      nfSyncEditorDirty(ev);
      toast('Updated successfully');
    });
    nfSyncEditorDirty(ev);
    root.querySelector('[data-code]')?.addEventListener('click', () => { location.hash = nfEditorPath(ev.code, 'code'); });
    root.querySelector('[data-preview]')?.addEventListener('click', () => { nfSaveFromForm(ev); location.hash = nfEditorPath(ev.code, 'preview'); });
    root.querySelector('[data-test]')?.addEventListener('click', () => openNotifTestModal(ev));
    nfWireAbandonedDelivery(ev);
    root.querySelectorAll('[data-dev]').forEach((bd) => bd.onclick = () => { notifDevice = bd.getAttribute('data-dev'); root.querySelectorAll('[data-dev]').forEach((x) => x.classList.toggle('on', x === bd)); nfUpdatePreview(ev); });
    ['nf-subject', 'nf-template'].forEach((id) => {
      const el = root.querySelector('#' + id);
      if (!el) return;
      const rememberTarget = () => {
        nfInsertTarget = id;
        const start = typeof el.selectionStart === 'number' ? el.selectionStart : el.value.length;
        const end = typeof el.selectionEnd === 'number' ? el.selectionEnd : start;
        nfInsertSelection = { id, start, end };
      };
      el.addEventListener('input', () => { rememberTarget(); nfSaveFromForm(ev); nfSyncEditorDirty(ev); });
      ['focus', 'click', 'keyup', 'select'].forEach((eventName) => el.addEventListener(eventName, rememberTarget));
    });
    root.querySelectorAll('[data-insert-token]').forEach((button) => button.onclick = () => {
      const token = button.getAttribute('data-insert-token');
      const isBlock = button.getAttribute('data-token-kind') === 'block';
      const targetId = isBlock ? 'nf-template' : nfInsertTarget;
      const field = root.querySelector('#' + targetId) || root.querySelector('#nf-template');
      if (!field || !token) return;
      const selection = nfInsertSelection.id === targetId && Number.isInteger(nfInsertSelection.start) && Number.isInteger(nfInsertSelection.end)
        ? nfInsertSelection
        : { start: field.value.length, end: field.value.length };
      const before = field.value.slice(0, selection.start);
      const after = field.value.slice(selection.end);
      const value = '{{' + token + '}}';
      field.value = before + value + after;
      const caret = before.length + value.length;
      field.focus();
      field.setSelectionRange(caret, caret);
      nfInsertTarget = targetId;
      nfInsertSelection = { id: targetId, start: caret, end: caret };
      field.dispatchEvent(new Event('input', { bubbles: true }));
      toast((window.I18N && window.I18N.t ? window.I18N.t('Variable inserted') : 'Variable inserted'));
    });
    root.querySelectorAll('[data-copy-token]').forEach((button) => button.onclick = () => {
      const token = button.getAttribute('data-copy-token');
      if (!token) return;
      try { navigator.clipboard.writeText('{{' + token + '}}'); } catch (e) {}
      toast((window.I18N && window.I18N.t ? window.I18N.t('Variable copied') : 'Variable copied'));
    });
  }

  // persist the form back into the event config (prototype: in-memory)
  function nfSaveFromForm(ev) {
    const g = (id) => { const el = root.querySelector('#' + id); return el ? el.value : undefined; };
    const c = ev.config;
    ['subject|nf-subject', 'preheader|nf-preheader', 'headline|nf-headline', 'copy|nf-copy', 'template|nf-template'].forEach((p) => { const [k, id] = p.split('|'); const v = g(id); if (v !== undefined) c[k] = k === 'template' ? nfSanitizeTemplate(ev, v) : v; });
    c.updatedAt = '2026-07-27';
  }

  function openNotifTestModal(ev) {
    modal({
      title: 'Send test email', width: 460, okText: 'Send test',
      body: '<div class="muted mb-4" style="font-size:13px;line-height:1.6">Send a test email with sample order data to check the recipient and message layout.</div>' +
        field('Recipient', window.SITE && window.SITE.email ? window.SITE.email : '', 'you@example.com'),
      onOk: (m, close) => {
        const inp = m.querySelector('input'); const to = inp ? inp.value : '';
        D.notifications.deliveryLog.push({ event: ev.code, recipient: to, recordedAt: new Date().toISOString() });
        close(); toast(to ? 'Test email sent to ' + to : 'Test email sent');
      },
    });
  }

  const NOTIF_STYLES = `
  .nf-group { margin-bottom: 22px; }
  .nf-group:last-child { margin-bottom: 0; }
  .nf-group-h { display: flex; align-items: center; gap: 8px; font-size: 11.5px; font-weight: 600; text-transform: uppercase; letter-spacing: .05em; color: var(--ink-muted); margin: 0 2px 8px; }
  .nf-soon { text-transform: none; letter-spacing: 0; font-size: 11px; font-weight: 500; color: var(--ink-muted); background: var(--panel); border: 1px solid var(--hair); border-radius: 9999px; padding: 1px 8px; }
  .nf-list { display: flex; flex-direction: column; gap: 10px; }
  .nf-row { display: flex; align-items: center; gap: 14px; padding: 13px 16px; border: 1px solid var(--hair); border-radius: 10px; background: #fff; cursor: pointer; transition: border-color .12s, background .12s; }
  .nf-row:hover { border-color: var(--brand); background: #fcfdff; }
  .nf-row.locked { cursor: default; background: var(--panel); }
  .nf-row.locked:hover { border-color: var(--hair); background: var(--panel); }
  .nf-ico { width: 36px; height: 36px; border-radius: 8px; background: #e6f0ff; color: var(--brand); display: grid; place-items: center; flex: none; }
  .nf-row.locked .nf-ico { background: #eef0f4; color: var(--ink-muted); }
  .nf-main { flex: 1; min-width: 0; }
  .nf-name { font-size: 14px; font-weight: 600; color: var(--ink); display: flex; align-items: center; gap: 8px; }
  .nf-desc { font-size: 12.5px; color: var(--ink-muted); margin-top: 2px; }
  .nf-right { display: flex; align-items: center; gap: 12px; flex: none; }
  .nf-chev { color: var(--ink-muted); display: inline-flex; }
  .nf-sender-card { display: flex; align-items: center; gap: 14px; padding: 16px; border: 1px solid #cfe0ff; border-radius: 10px; background: #f8fbff; }
  .nf-sender-ico { width: 36px; height: 36px; display: grid; place-items: center; flex: none; border-radius: 8px; background: #e6f0ff; color: var(--brand); }
  .nf-sender-address { font-size: 13px; color: var(--ink); margin-top: 3px; }
  .nf-sender-card .btn { flex: none; }
  .nf-list-shell { width: min(860px, 100%); margin: 0 auto; }
  .nf-sender-layout { display: flex; flex-direction: column; gap: 16px; align-items: stretch; }
  .nf-section-title { font-size: 14px; font-weight: 650; color: var(--ink); margin-bottom: 16px; }
  .nf-sender-domain-section { display: flex; flex-direction: column; gap: 12px; }
  .nf-sender-domain-section .nf-section-title { margin: 0 2px 2px; }
  .nf-sender-domain-card { border: 1px solid var(--hair); border-radius: 12px; padding: 17px 18px; background: #fff; box-shadow: 0 1px 2px rgb(21 32 51 / 3%); }
  .nf-sender-domain-card.is-default { background: #fbfcff; }
  .nf-sender-domain-card.is-branded { border: 0; background: transparent; box-shadow: none; }
  .nf-sender-domain-card.is-branded.has-domain { background: transparent; }
  .nf-sender-domain-card-head { display: flex; align-items: flex-start; gap: 12px; }
  .nf-sender-domain-icon { display: grid; place-items: center; width: 36px; height: 36px; flex: none; border-radius: 9px; background: #eef2f6; color: #64748b; }
  .nf-sender-domain-icon.is-branded { background: #e6f0ff; color: var(--brand); }
  .nf-sender-domain-card-main { flex: 1; min-width: 0; padding-top: 1px; }
  .nf-sender-domain-card-title { color: var(--ink); font-size: 14px; font-weight: 650; line-height: 1.35; }
  .nf-sender-domain-card-address { margin-top: 4px; color: var(--ink-body); font-size: 13px; font-weight: 600; line-height: 1.45; overflow-wrap: anywhere; }
  .nf-sender-domain-card-copy { margin: 2px 0 0 48px; color: var(--ink-muted); font-size: 12.5px; line-height: 1.55; }
  .nf-sender-domain-card-main .nf-sender-domain-card-copy.is-inline { margin: 3px 0 0; }
  .nf-sender-domain-card-actions { display: flex; margin: 14px 0 0 48px; }
  .nf-sender-domain-card-actions .btn { min-width: 132px; }
  .nf-sender-domain-card-controls { display: flex; align-items: center; gap: 10px; flex: none; margin-left: auto; }
  .nf-sender-domain-remove { border: 0; padding: 3px 0; color: #b42318; background: transparent; font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; }
  .nf-sender-domain-remove:hover { color: #8f1d14; text-decoration: underline; }
  .nf-branded-domain-flow { display: flex; flex-direction: column; gap: 12px; padding: 16px; border: 1px solid #cfe0ff; border-radius: 12px; background: linear-gradient(135deg, #fbfdff 0%, #f5f9ff 100%); }
  .nf-branded-domain-flow > .nf-sender-domain-card { padding: 0; }
  .nf-branded-domain-flow > .nf-email-domain-setup { margin: 0; }
  .nf-sender-ref { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px; margin: 0 0 14px; border: 1px solid var(--hair); border-radius: 8px; background: var(--panel); }
  .nf-copy { width: 100%; min-height: 150px; padding: 10px 12px; border: 1px solid var(--ctl); border-radius: 8px; resize: vertical; color: var(--ink); background: #fff; font: 13px/1.6 inherit; }
  .nf-copy:focus { outline: none; border-color: var(--brand); }
  .nf-domain-list { display: flex; flex-direction: column; gap: 10px; }
  .nf-domain-row { display: flex; align-items: center; gap: 14px; padding: 0; border: 1px solid #dfe5ec; border-radius: 10px; background: #fff; overflow: hidden; }
  .nf-domain-row.has-dns { display: block; padding: 0; overflow: hidden; }
  .nf-domain-main { width: 100%; }
  .nf-domain-header { padding: 18px 20px 16px; }
  .nf-domain-facts { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(220px, .8fr); border-top: 1px solid #e8edf3; }
  .nf-domain-cell { min-width: 0; padding: 16px 20px; }
  .nf-domain-cell + .nf-domain-cell { border-left: 1px solid #e8edf3; }
  .nf-domain-field-label { margin-bottom: 8px; color: #778294; font-size: 11.5px; font-weight: 600; letter-spacing: .02em; }
  .nf-domain-value { display: flex; align-items: center; gap: 8px; min-width: 0; color: var(--ink); font-size: 14px; font-weight: 600; line-height: 1.45; }
  .nf-domain-value .pill, .nf-domain-status-value .pill { flex: none; white-space: nowrap; }
  .nf-domain-address { overflow-wrap: anywhere; }
  .nf-domain-cell-hint { margin-top: 5px; color: var(--ink-muted); font-size: 12px; line-height: 1.45; }
  .nf-domain-status { background: #fbfcfe; }
  .nf-domain-status-value { display: flex; align-items: center; min-height: 20px; }
  .nf-domain-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 10px; }
  .nf-pending { color: var(--ink-muted); font-size: 12px; }
  .nf-dns-table { border: 1px solid var(--hair); border-radius: 8px; overflow: hidden; }
  .nf-dns-row { display: grid; grid-template-columns: 88px 160px minmax(0, 1fr); border-top: 1px solid var(--hair); }
  .nf-dns-row.nf-dns-inline { grid-template-columns: 76px 148px minmax(0, 1fr) 64px; }
  .nf-dns-row:first-child { border-top: 0; }
  .nf-dns-head { background: var(--panel); font-size: 12px; font-weight: 600; color: var(--ink-muted); }
  .nf-dns-cell { min-width: 0; padding: 10px 12px; font-size: 12.5px; overflow-wrap: anywhere; }
  .nf-mono { font-family: ui-monospace, Menlo, Consolas, monospace; }
  .nf-domain-dns { border-top: 1px solid var(--hair); padding: 12px 14px 14px; background: #fbfdff; }
  .nf-dns-guide { margin: 0 0 10px; color: var(--ink-muted); font-size: 12px; line-height: 1.5; }
  .nf-dns-copy-cell { display: flex; align-items: center; justify-content: flex-end; }
  .nf-dns-copy { padding: 4px 8px; border: 1px solid var(--ctl); border-radius: 6px; background: #fff; color: var(--brand); font: inherit; font-size: 12px; cursor: pointer; }
  .nf-dns-copy:hover { border-color: var(--brand); background: #f7faff; }
  .nf-email-domain-setup { margin-top: 2px; }
  .nf-email-domain-setup-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin: 0; }
  .nf-email-domain-setup-title { color: var(--ink); font-size: 14px; font-weight: 650; line-height: 1.4; }
  .nf-email-domain-setup-copy { margin-top: 3px; color: var(--ink-muted); font-size: 12.5px; line-height: 1.45; overflow-wrap: anywhere; }
  .nf-email-setup-grid { display: grid; grid-template-columns: 1fr; gap: 12px; margin-top: 12px; }
  .nf-email-setup-path { display: flex; flex-direction: column; min-height: 0; padding: 16px; border: 1px solid var(--hair); border-radius: 10px; background: #fff; }
  .nf-email-setup-path.is-primary { border-color: #b9d2ff; background: #fbfdff; }
  .nf-email-setup-path-head { display: flex; align-items: flex-start; gap: 10px; }
  .nf-email-setup-icon { display: grid; place-items: center; width: 32px; height: 32px; flex: none; border-radius: 8px; color: var(--brand); background: #eaf2ff; }
  .nf-email-setup-icon.is-muted { color: var(--ink-muted); background: #f2f4f7; }
  .nf-email-setup-path-head > div { min-width: 0; flex: 1; }
  .nf-email-setup-path-head strong { display: block; color: var(--ink); font-size: 14px; line-height: 1.35; }
  .nf-email-setup-path-head small { display: block; margin-top: 2px; color: var(--ink-muted); font-size: 12px; line-height: 1.4; }
  .nf-email-setup-recommended { flex: none; padding: 3px 7px; border-radius: 999px; color: var(--brand); background: #eaf2ff; font-size: 10.5px; font-weight: 650; white-space: nowrap; }
  .nf-email-setup-path p { margin: 13px 0; color: var(--ink-muted); font-size: 12.5px; line-height: 1.55; }
  .nf-email-setup-path-action { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: auto; }
  .nf-email-setup-path-action .btn { flex: none; }
  .nf-email-provider-list { display: flex; flex-basis: 100%; flex-wrap: wrap; gap: 6px; }
  .nf-email-provider-list span { padding: 4px 7px; border: 1px solid #dce5f5; border-radius: 5px; color: var(--ink-body); background: #fff; font-size: 11.5px; font-weight: 600; }
  .nf-email-setup-connected { display: inline-flex; align-items: center; gap: 7px; color: #16875b; font-size: 12.5px; font-weight: 600; }
  .nf-email-setup-connected svg { width: 15px; height: 15px; }
  .nf-email-dns-records { width: 100%; overflow: hidden; border: 1px solid var(--hair); border-radius: 8px; background: #fff; }
  .nf-email-dns-records-title { padding: 9px 11px; border-bottom: 1px solid var(--hair); color: var(--ink-muted); background: var(--panel); font-size: 11.5px; font-weight: 650; }
  .nf-email-dns-row { display: grid; grid-template-columns: 64px minmax(0, .9fr) minmax(0, 1.1fr) auto; gap: 8px; align-items: center; padding: 9px 10px; border-top: 1px solid var(--hair); }
  .nf-email-dns-row:first-of-type { border-top: 0; }
  .nf-email-dns-row code { min-width: 0; overflow-wrap: anywhere; color: var(--ink-body); font: 11.5px/1.45 ui-monospace, Menlo, Consolas, monospace; }
  .nf-email-setup-actions { display: flex; flex-wrap: wrap; gap: 8px; }
  .nf-email-verification-error { display: flex; flex-basis: 100%; align-items: flex-start; gap: 8px; margin-top: 2px; padding: 10px 11px; border: 1px solid #f7c7c3; border-radius: 8px; color: #b42318; background: #fff1f0; font-size: 12px; line-height: 1.45; }
  .nf-email-verification-error svg { width: 15px; height: 15px; flex: none; margin-top: 1px; }
  .nf-email-verification-error div { display: grid; gap: 1px; }
  .nf-email-verification-error strong { font-weight: 700; }
  .nf-email-verification-error span { color: #c23b32; }
  @media (max-width: 840px) { .nf-domain-facts { grid-template-columns: 1fr; } .nf-domain-cell + .nf-domain-cell { border-left: 0; border-top: 1px solid #e8edf3; } }
  @media (max-width: 620px) { .nf-email-setup-grid { grid-template-columns: 1fr; } .nf-email-setup-path { min-height: 0; } .nf-email-dns-row { grid-template-columns: 54px minmax(0, 1fr) auto; } .nf-email-dns-row code:nth-child(3) { grid-column: 2; grid-row: 2; } .nf-email-dns-row .nf-dns-copy { grid-column: 3; grid-row: 1 / 3; } }
  @media (max-width: 620px) { .nf-sender-card { align-items: flex-start; flex-wrap: wrap; } .nf-sender-card .btn { width: 100%; } .nf-sender-ref { align-items: flex-start; flex-direction: column; } .nf-sender-domain-card { padding: 15px; } .nf-branded-domain-flow { gap: 12px; padding: 15px; } .nf-sender-domain-card-head { gap: 10px; flex-wrap: wrap; } .nf-sender-domain-card-controls { width: calc(100% - 46px); margin-left: 46px; justify-content: space-between; } .nf-sender-domain-card-copy, .nf-sender-domain-card-actions { margin-left: 0; } .nf-sender-domain-card-actions .btn { width: 100%; } .nf-dns-row { grid-template-columns: 68px 104px minmax(0, 1fr); } .nf-dns-row.nf-dns-inline { grid-template-columns: 58px minmax(0, 1fr) 54px; } .nf-dns-inline-head { display: none; } .nf-dns-row.nf-dns-inline > :nth-child(1) { grid-column: 1; grid-row: 1; } .nf-dns-row.nf-dns-inline > :nth-child(2) { grid-column: 2 / 4; grid-row: 1; } .nf-dns-row.nf-dns-inline > :nth-child(3) { grid-column: 2; grid-row: 2; } .nf-dns-row.nf-dns-inline > :nth-child(4) { grid-column: 3; grid-row: 2; } .nf-dns-cell { padding: 9px; font-size: 11.5px; } }

  /* Shopify-style notification editor */
  .nf-shop-shell { width: min(860px, 100%); margin: 0 auto; }
  .nf-shop-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: 0 0 18px; }
  .nf-crumb { color: var(--ink); font-size: 20px; font-weight: 650; line-height: 1.4; }
  .nf-shop-preview, .nf-code-page { width: 100%; margin: 0 auto; }
  .nf-shop-preview { padding: 12px 18px 18px; border: 1px solid var(--hair); border-radius: 12px; background: #fff; }
  .nf-code-notice { margin: 16px 0; padding: 16px 18px; border: 1px solid var(--hair); border-radius: 12px; background: #fff; color: var(--ink-body); font-size: 13px; line-height: 1.65; }
  .nf-code-notice-title { color: var(--ink); font-size: 14px; font-weight: 650; margin-bottom: 4px; }
  .nf-variable-panel { margin: 0 0 16px; padding: 15px 18px 16px; border: 1px solid var(--hair); border-radius: 12px; background: #fff; }
  .nf-variable-panel-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 14px; }
  .nf-variable-panel-title { color: var(--ink); font-size: 14px; font-weight: 650; line-height: 1.4; }
  .nf-variable-panel-copy { margin-top: 3px; color: var(--ink-muted); font-size: 12px; line-height: 1.5; }
  .nf-variable-panel-note { max-width: 220px; color: var(--ink-muted); font-size: 11.5px; line-height: 1.45; text-align: right; }
  .nf-variable-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 13px; }
  .nf-var-group { min-width: 0; }
  .nf-var-group-title { margin: 0 0 6px; color: var(--ink-body); font-size: 12px; font-weight: 600; }
  .nf-var-token-list { display: flex; flex-wrap: wrap; gap: 6px; }
  .nf-var-token { display: inline-flex; min-width: 0; max-width: 100%; overflow: hidden; border: 1px solid #dfe5ed; border-radius: 6px; background: #f8fafc; }
  .nf-var-insert { min-width: 0; max-width: 100%; overflow: hidden; border: 0; padding: 5px 7px; background: transparent; color: #2458a8; cursor: pointer; font: 12px/1.35 ui-monospace, SFMono-Regular, Consolas, monospace; text-align: left; }
  .nf-var-insert:hover { background: #edf4ff; }
  .nf-var-insert code { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: inherit; }
  .nf-var-copy { flex: none; border: 0; border-left: 1px solid #dfe5ed; padding: 5px 7px; background: #fff; color: var(--ink-muted); cursor: pointer; font-size: 11px; line-height: 1.35; }
  .nf-var-copy:hover { color: var(--brand); background: #f7faff; }
  .nf-code-card { padding: 18px; border: 1px solid var(--hair); border-radius: 12px; background: #fff; }
  .nf-code-card-title { color: var(--ink); font-size: 14px; font-weight: 650; margin: 0 0 16px; }
  .nf-code-wrap { display: grid; grid-template-columns: 44px minmax(0, 1fr); min-height: 420px; border: 1px solid var(--ctl); border-radius: 8px; overflow: hidden; background: #fbfbfc; }
  .nf-code-gutter { padding: 12px 9px; border-right: 1px solid var(--hair); color: #9aa3b2; background: #f7f8fa; text-align: right; font: 12px/1.55 ui-monospace, SFMono-Regular, Consolas, monospace; user-select: none; }
  .nf-code { width: 100%; min-height: 420px; border: 0; outline: 0; resize: vertical; padding: 12px 14px; color: #263041; background: transparent; font: 12px/1.55 ui-monospace, SFMono-Regular, Consolas, monospace; white-space: pre-wrap; overflow-wrap: anywhere; overflow-x: hidden; tab-size: 2; }
  @media (max-width: 620px) { .nf-shop-head { align-items: flex-start; flex-direction: column; } .nf-shop-head > .flex:last-child { width: 100%; flex-wrap: wrap; } .nf-shop-head .btn { flex: 1; } .nf-shop-preview, .nf-code-card { padding: 12px; } .nf-code-wrap, .nf-code { min-height: 340px; } .nf-variable-panel { padding: 13px; } .nf-variable-panel-head { flex-direction: column; gap: 5px; } .nf-variable-panel-note { max-width: none; text-align: left; } .nf-variable-grid { grid-template-columns: 1fr; gap: 12px; } }
  .nf-label { display: block; font-size: 13px; font-weight: 600; color: var(--ink); margin: 0 0 6px; }
  .nf-hint { font-size: 11.5px; color: var(--ink-muted); margin-top: 5px; line-height: 1.5; }

  /* preview */
  .nf-pv-head { display: flex; min-height: 40px; align-items: center; justify-content: space-between; margin-bottom: 12px; }
  .nf-pv-title { display: flex; align-items: center; align-self: stretch; color: var(--ink); font-size: 13px; font-weight: 600; line-height: 1.35; }
  .nf-seg { display: inline-flex; border: 1px solid var(--ctl); border-radius: 8px; overflow: hidden; }
  .nf-seg button { border: none; background: #fff; padding: 6px 14px; font-size: 12.5px; color: var(--ink-body); cursor: pointer; }
  .nf-seg button + button { border-left: 1px solid var(--ctl); }
  .nf-seg button.on { background: var(--brand); color: #fff; }
  .nf-inbox { border: 1px solid var(--hair); border-bottom: none; border-radius: 10px 10px 0 0; background: #fff; padding: 10px 14px; font-size: 12.5px; }
  .nf-inbox .l { color: var(--ink-muted); } .nf-inbox .v { margin-left: 6px; color: var(--ink); font-weight: 500; }
  .nf-stage { border: 1px solid var(--hair); border-radius: 0 0 10px 10px; background: #eef1f5; padding: 18px 12px; overflow: hidden; display: flex; justify-content: center; align-items: flex-start; }
  .email-card { background: #fff; border-radius: 12px; box-shadow: 0 4px 16px rgb(16 24 40 / 8%); overflow: hidden; margin: 0; flex: none; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif; }
  .email-card .nf-h { margin: 0 0 10px; font-size: 22px; font-weight: 700; color: #1f2430; letter-spacing: -.01em; }
  .email-card .nf-lead { margin: 0 0 22px; font-size: 15px; color: #5a6473; line-height: 1.7; }
  .email-card .nf-fine { margin: 18px 0 0; font-size: 13px; color: #9aa3b2; line-height: 1.7; }
  /* Shopify notification geometry: header, content, summary, customer information and footer. */
  .email-card { border-radius: 0; box-shadow: none; color: #777; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif; }
  .email-card .nf-email-inner { box-sizing: border-box; padding: 32px 40px; }
  .email-card .nf-email-header { background: #fff; }
  .email-card .nf-email-header .nf-email-inner { display: flex; align-items: center; justify-content: space-between; gap: 24px; }
  .email-card .nf-email-shop-name { color: #000; font-size: 20px; font-weight: 500; line-height: 1.25; text-decoration: none; }
  .email-card .nf-email-order-number { color: #999; font-size: 14px; line-height: 1.45; text-align: right; white-space: nowrap; }
  .email-card .nf-email-body { padding: 34px 40px 0; }
  .email-card .nf-h { margin: 0 0 10px; color: #000; font-size: 24px; font-weight: 400; letter-spacing: 0; line-height: 1.333; }
  .email-card .nf-lead { margin: 0; color: #777; font-size: 16px; line-height: 1.5; }
  .email-card .nf-email-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin: 30px 0 0; }
  .email-card .nf-email-button { display: inline-block; box-sizing: border-box; border-radius: 4px; color: #fff; font-size: 14px; font-weight: 600; line-height: 1.2; padding: 14px 22px; text-decoration: none; }
  .email-card .nf-email-action-or { color: #737373; font-size: 14px; }
  .email-card .nf-email-store-link { font-size: 14px; text-decoration: none; }
  .email-card .nf-email-section { margin: 36px -40px 0; background: #fff; }
  .email-card .nf-email-section-inner { padding: 32px 40px; }
  .email-card .nf-email-section h3 { margin: 0 0 21px; color: #000; font-size: 20px; font-weight: 400; line-height: 1.3; }
  .email-card .nf-email-product-row { display: flex; align-items: center; gap: 14px; padding: 14px 0; border-top: 1px solid #e6e6e6; }
  .email-card .nf-email-product-row:first-child { border-top: 0; padding-top: 0; }
  .email-card .nf-email-product-row.is-bundle { align-items: flex-start; }
  .email-card .nf-email-product-image { display: flex; align-items: center; justify-content: center; width: 60px; height: 60px; flex: none; box-sizing: border-box; border: 1px solid #dedede; border-radius: 4px; background: #f6f6f6; font-size: 16px; font-weight: 600; }
  .email-card .nf-email-product-copy { min-width: 0; flex: 1; }
  .email-card .nf-email-product-title, .email-card .nf-email-product-price { color: #555; font-size: 16px; font-weight: 500; line-height: 1.35; }
  .email-card .nf-email-bundle-badge { display: inline-block; margin: 0 7px 0 0; padding: 1px 5px; border-radius: 3px; background: #f0f4ff; color: #526bba; font-size: 11px; font-weight: 600; line-height: 1.35; vertical-align: 1px; }
  .email-card .nf-email-product-variant { margin-top: 3px; color: #999; font-size: 14px; line-height: 1.4; }
  .email-card .nf-email-subscription { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; margin-top: 5px; color: #777; font-size: 13px; line-height: 1.4; }
  .email-card .nf-email-subscription span:first-child { color: #555; font-weight: 500; }
  .email-card .nf-email-subscription b { color: #aaa; font-size: 12px; }
  .email-card .nf-email-product-discounts { margin-top: 4px; }
  .email-card .nf-email-product-discount { display: flex; align-items: flex-start; gap: 5px; margin-top: 3px; color: #777; font-size: 14px; line-height: 1.35; }
  .email-card .nf-email-product-discount svg { display: block; width: 13px; height: 13px; flex: none; margin-top: 3px; }
  .email-card .nf-email-product-discount span { min-width: 0; overflow-wrap: break-word; word-break: normal; }
  .email-card .nf-email-bundle-component { display: flex; align-items: flex-start; gap: 9px; margin: 10px 0 0; padding: 10px 0 0 10px; border-top: 1px solid #f0f0f0; }
  .email-card .nf-email-summary.is-abandoned .nf-email-bundle-component { border-top: 0; padding-top: 0; }
  .email-card .nf-email-bundle-component-image { width: 36px; height: 36px; flex: none; box-sizing: border-box; border: 1px solid #e4e4e4; border-radius: 3px; background: #fafafa; }
  .email-card .nf-email-bundle-component-copy { min-width: 0; flex: 1; }
  .email-card .nf-email-bundle-component-name { display: block; }
  .email-card .nf-email-included { display: inline-block; margin: 0 6px 0 0; padding: 1px 5px; border-radius: 3px; background: #f4f5f7; color: #8b919c; font-size: 11px; font-weight: 600; line-height: 1.35; vertical-align: 1px; }
  .email-card .nf-email-bundle-component-title { color: #666; font-size: 13px; font-weight: 500; line-height: 1.4; overflow-wrap: break-word; word-break: normal; }
  .email-card .nf-email-bundle-component-variant { margin-top: 2px; color: #999; font-size: 12px; line-height: 1.4; }
  .email-card .nf-email-product-price { white-space: nowrap; }
  .email-card .nf-email-product-row.is-bundle .nf-email-product-price { padding-top: 1px; }
  .email-card .nf-email-product-price { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
  .email-card .nf-email-product-price del { color: #999; font-size: 14px; font-weight: 400; }
  .email-card .nf-email-totals { width: 60%; margin: 22px 0 0 auto; }
  .email-card .nf-email-total-row { display: flex; justify-content: space-between; gap: 18px; padding: 4px 0; color: #777; font-size: 16px; line-height: 1.2; }
  .email-card .nf-email-total-row > span:last-child { color: #555; font-weight: 600; text-align: right; white-space: nowrap; }
  .email-card .nf-email-total-row.is-strong { color: #777; font-size: 16px; font-weight: 400; line-height: 1.25; }
  .email-card .nf-email-total-row.is-strong > span:last-child { color: #555; font-size: 20px; font-weight: 600; }
  .email-card .nf-email-total-paid .nf-email-total-row.is-strong > span:last-child { font-size: 16px; }
  .email-card .nf-email-discount-code { display: flex; align-items: center; gap: 6px; padding: 4px 0 6px 6px; color: #777; font-size: 14px; line-height: 1.35; }
  .email-card .nf-email-discount-code svg { display: block; width: 13px; height: 13px; flex: none; }
  .email-card .nf-email-total-row > span:last-child { display: inline-flex; align-items: baseline; justify-content: flex-end; gap: 10px; }
  .email-card .nf-email-total-row .nf-email-shipping-original { color: #777; font-weight: 400; text-decoration: line-through; }
  .email-card .nf-email-total-row strong { color: #555; font-weight: 600; }
  .email-card .nf-email-total-divider { width: 60%; margin: 20px 0 0 auto; padding-top: 20px; border-top: 1px solid #dedede; }
  .email-card .nf-email-total-paid { margin-top: 14px; }
  .email-card .nf-email-total-discount { margin: 10px 0 0; color: #777; font-size: 16px; line-height: 1.1; text-align: right; }
  .email-card .nf-email-refund-payments { width: 60%; margin: 20px 0 0 auto; padding-top: 18px; border-top: 1px solid #dedede; }
  .email-card .nf-email-refund-payment-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; padding: 5px 0; color: #737373; font-size: 14px; line-height: 1.45; }
  .email-card .nf-email-refund-payment-row span, .email-card .nf-email-refund-payment-row small { display: block; }
  .email-card .nf-email-refund-payment-row small { margin-top: 1px; color: #8b8b8b; font-size: 12px; }
  .email-card .nf-email-refund-payment-row strong { color: #545454; font-size: 14px; font-weight: 600; white-space: nowrap; }
  .email-card .nf-email-invoice { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin: 0; padding: 22px 0; border-bottom: 1px solid #e6e6e6; }
  .email-card .nf-email-customer-grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 36px; row-gap: 26px; }
  .email-card .nf-email-info-block { min-width: 0; }
  .email-card .nf-email-info-title { margin: 0 0 5px; color: #555; font-size: 16px; font-weight: 500; line-height: 1.2; }
  .email-card .nf-email-invoice-meta, .email-card .nf-email-info-value { color: #777; font-size: 16px; line-height: 1.5; }
  .email-card .nf-email-invoice a { font-size: 14px; font-weight: 500; text-decoration: none; white-space: nowrap; }
  .email-card .nf-email-payment-brand { display: inline-block; margin-right: 7px; padding: 1px 4px; border: 1px solid #dedede; border-radius: 2px; color: #2457a6; font-size: 10px; font-weight: 700; line-height: 1.2; vertical-align: 1px; }
  .email-card .nf-email-footer { margin-top: 36px; border-top: 1px solid #e6e6e6; color: #737373; font-size: 13px; line-height: 1.6; text-align: center; }
  .email-card.is-refund .nf-email-footer { margin-top: 20px; }
  .email-card .nf-email-footer a { text-decoration: none; }
  .email-card.is-mobile .nf-email-inner, .email-card.is-mobile .nf-email-body, .email-card.is-mobile .nf-email-section-inner { padding-left: 24px; padding-right: 24px; }
  .email-card.is-mobile .nf-email-section { margin-left: -24px; margin-right: -24px; }
  .email-card.is-mobile .nf-email-totals, .email-card.is-mobile .nf-email-total-divider, .email-card.is-mobile .nf-email-refund-payments { width: 100%; }
  .email-card.is-mobile .nf-email-header .nf-email-inner { gap: 12px; }
  .email-card.is-mobile .nf-email-shop-name { font-size: 18px; }
  .email-card.is-mobile .nf-email-product-row { display: grid; grid-template-columns: 48px minmax(0, 1fr) auto; column-gap: 10px; row-gap: 4px; align-items: start; }
  .email-card.is-mobile .nf-email-product-image { grid-column: 1; grid-row: 1 / -1; align-self: start; width: 48px; height: 48px; }
  .email-card.is-mobile .nf-email-product-copy { display: contents; }
  .email-card.is-mobile .nf-email-product-head { grid-column: 2; grid-row: 1; min-width: 0; }
  .email-card.is-mobile .nf-email-product-price { grid-column: 3; grid-row: 1; }
  .email-card.is-mobile .nf-email-product-details { grid-column: 2 / -1; min-width: 0; }
  .email-card.is-mobile .nf-email-product-details > :first-child { margin-top: 0; }
  .email-card.is-mobile .nf-email-product-title { overflow-wrap: break-word; word-break: normal; }
  .email-card.is-mobile .nf-email-subscription { flex-wrap: wrap; white-space: normal; }
  .email-card.is-mobile .nf-email-product-discount { align-items: flex-start; font-size: 13px; }
  .email-card.is-mobile .nf-email-product-discount span { white-space: normal; overflow-wrap: break-word; word-break: normal; }
  .email-card.is-mobile .nf-email-bundle-component { padding-left: 0; gap: 8px; }
  .email-card.is-mobile .nf-email-bundle-component-image { width: 32px; height: 32px; }
  .email-card.is-mobile .nf-email-bundle-component-name { display: block; }
  .email-card.is-mobile .nf-email-included { display: inline-block; margin: 0 6px 0 0; }
  .email-card.is-mobile .nf-email-bundle-component-title { white-space: normal; overflow-wrap: break-word; }
  .email-card.is-mobile .nf-email-customer-grid { grid-template-columns: 1fr 1fr; column-gap: 16px; row-gap: 18px; }
  .email-card.is-mobile .nf-email-info-block:nth-child(1),
  .email-card.is-mobile .nf-email-info-block:nth-child(2) { grid-column: 1 / -1; }
  .email-card.is-mobile .nf-email-info-title { font-size: 15px; }
  .email-card.is-mobile .nf-email-info-value { font-size: 15px; line-height: 1.45; }
  .nf-unktag { background: #fff4d6; color: #92660a; border-radius: 4px; padding: 0 4px; font-size: .92em; }

  `;

  // ===========================================================================
  // ADVERTISING & ANALYTICS — store-level checkout event delivery
  // Existing verified configuration is active automatically. This page is an
  // exception-driven health surface, not a merchant-facing event editor.
  // ===========================================================================
  function resolveMetaConnection(meta) {
    const detected = (meta.detectedPixels || []).map((pixel) => typeof pixel === 'string' ? pixel : pixel.id).filter(Boolean);
    const authorization = meta.authorization || { status: 'Not connected', authorizedPixelIds: [] };
    const authorized = authorization.authorizedPixelIds || [];
    const matches = Array.from(new Set(detected.filter((pixelId) => authorized.includes(pixelId))));
    const singleDetected = detected.length === 1;
    const existing = meta.silentExistingCapi || {};
    const manual = meta.manualCapi || {};
    const existingMatch = Boolean(existing.valid && singleDetected && existing.pixelId === detected[0]);
    const manualToken = typeof manual.token === 'string' ? manual.token.trim() : '';
    const manualMatch = Boolean(manual.valid && manualToken && singleDetected && manual.pixelId === detected[0]);
    const authorizedMatch = Boolean(authorization.status === 'Connected' && singleDetected && matches.length === 1);

    if (!detected.length) {
      return { status: 'no_pixel', state: 'Not connected', detected, authorization: authorization.status, match: 'No Pixel detected', browser: 'No Pixel detected', server: 'Needs connection', serverConnected: false, canConnect: false };
    }
    if (existingMatch) {
      return { status: 'matched', state: 'Active', detected, authorization: 'Not needed', match: 'Automatically adopted', browser: 'Browser Pixel active', server: 'Conversions API connected', serverConnected: true, source: meta.source, credentialSource: 'Existing server connection', lastCapiResponse: meta.lastCapiResponse, authorizedPixelId: detected[0] };
    }
    if (manualMatch) {
      return { status: 'matched', state: 'Active', detected, authorization: 'Not needed', match: 'Detected Pixel matched', browser: 'Browser Pixel active', server: 'Conversions API connected', serverConnected: true, source: 'Connected with a manually added access token', credentialSource: 'Manual access token', lastCapiResponse: meta.lastCapiResponse, authorizedPixelId: detected[0] };
    }
    if (authorizedMatch) {
      return { status: 'matched', state: 'Active', detected, authorization: 'Authorized', match: 'Exact Pixel match', browser: 'Browser Pixel active', server: 'Conversions API connected', serverConnected: true, source: 'Connected through Meta authorization', credentialSource: 'Connected through Meta authorization', lastCapiResponse: meta.lastCapiResponse, authorizedPixelId: matches[0] };
    }
    if (detected.length > 1) {
      return { status: 'multiple', state: 'Needs attention', detected, authorization: authorization.status, match: 'Multiple Pixels detected', browser: 'Browser Pixel active', server: 'Needs connection', serverConnected: false, canConnect: false };
    }
    if (authorization.status === 'Connected') {
      return { status: 'mismatch', state: 'Needs attention', detected, authorization: 'Authorized', match: 'Pixel mismatch', browser: 'Browser Pixel active', server: 'Needs connection', serverConnected: false, canConnect: true };
    }
    return { status: 'browser_only', state: 'Browser only', detected, authorization: authorization.status, match: 'Ready for access token', browser: 'Browser Pixel active', server: 'Needs connection', serverConnected: false, canConnect: true, source: 'Detected on your Shopify storefront' };
  }

  function renderAdvertisingAnalytics() {
    const a = D.advertisingAnalytics;
    const metaConnection = resolveMetaConnection(a.meta);
    const connectedChannelCount = (metaConnection.serverConnected ? 1 : 0) + (a.google.state === 'Active' ? 1 : 0);
    const connectedChannelText = connectedChannelCount === 0 ? 'No channels connected' : connectedChannelCount === 1 ? '1 channel connected' : connectedChannelCount + ' channels connected';
    const metaOverview = metaConnection.status === 'browser_only' ? 'Meta browser events active' : (metaConnection.status === 'multiple' || metaConnection.status === 'mismatch') ? 'Meta needs attention' : metaConnection.status === 'no_pixel' ? 'Meta not connected' : '';
    const channelTitle = (channel) => channel === 'meta' ? 'Meta' : 'Google';
    const channelIcon = (channel) => channel === 'meta' ? I.facebook : I.google;
    const isActive = (channel) => channel === 'meta' ? resolveMetaConnection(a.meta).state !== 'Not connected' : a[channel].state === 'Active';
    const localize = (text) => window.I18N && typeof window.I18N.t === 'function' ? window.I18N.t(text) : text;
    const ga4S2SConnected = (item) => {
      const config = item.measurementProtocol || {};
      return Boolean(config.valid && typeof config.apiSecret === 'string' && config.apiSecret.trim());
    };
    const status = (value) => {
      const tone = value === 'Active' ? ' active' : value === 'Browser only' ? ' browser-only' : value === 'Needs attention' ? ' attention' : '';
      return '<span class="aa-status' + tone + '"><i></i>' + esc(value) + '</span>';
    };
    const metaCard = () => {
      const item = a.meta;
      const connection = resolveMetaConnection(item);
      const detected = connection.detected;
      const detectedLabel = detected.length === 1 ? detected[0] : detected.length + ' Pixels';
      const identifiers = '<div class="aa-id"><span>Detected storefront Pixel</span><strong>' + esc(detectedLabel || '—') + '</strong></div>';
      const stateRows = '<div><span>Browser Pixel</span><b>' + esc(connection.browser) + '</b></div>' +
        '<div><span>Conversions API</span><b>' + esc(connection.server) + '</b></div>' +
        '<div><span>Pixel match</span><b>' + esc(connection.match) + '</b></div>' +
        (connection.serverConnected ? '<div><span>Server event source</span><b>' + esc(connection.credentialSource) + '</b></div>' : '');
      const footerCopy = connection.serverConnected ? 'Browser Pixel and server events use the same matched Pixel.' : connection.status === 'no_pixel' ? 'No Meta Pixel was detected on the storefront.' : connection.status === 'multiple' ? 'A unique storefront Pixel is required before server events can be enabled.' : 'Browser events continue. Add an access token to also send server-side Purchase and refund events.';
      const action = connection.serverConnected ? 'manage-meta' : 'configure-capi';
      const actionLabel = connection.serverConnected ? 'Manage CAPI' : connection.canConnect ? 'Add access token' : 'Manage connection';
      return '<section class="aa-channel-card' + (connection.serverConnected ? ' is-active' : ' is-off') + '">' +
        '<header><span class="aa-channel-icon meta">' + channelIcon('meta') + '</span><div><h2>Meta</h2><p>' + esc(connection.source || footerCopy) + '</p></div>' + status(connection.state) + '</header>' +
        '<div class="aa-identifiers">' + identifiers + '</div>' +
        '<dl class="aa-state-list">' + stateRows + '</dl>' +
        '<footer><small>' + esc(footerCopy) + '</small><div><button class="btn btn-default" type="button" data-aa-action="' + action + '" data-aa-channel="meta">' + actionLabel + '</button></div></footer>' +
      '</section>';
    };
    const card = (channel) => {
      if (channel === 'meta') return metaCard();
      const item = a[channel];
      const active = isActive(channel);
      const ga4ServerConnected = ga4S2SConnected(item) && active;
      const ga4ServerState = ga4ServerConnected ? 'Server events connected' : active ? 'Needs API secret' : 'Not connected';
      const inactiveMessage = localize('No checkout events are sent to this destination.');
      const identifiers = '<div class="aa-id"><span>GTM</span><strong>' + esc(item.gtmId) + '</strong></div><div class="aa-id"><span>GA4</span><strong>' + esc(item.ga4Id) + '</strong></div>';
      const stateRows = '<div><span>GA4 event delivery</span><b>' + esc(active ? item.ga4Route : 'Not connected') + '</b></div>' +
        '<div><span>GA4 server events</span><b>' + esc(ga4ServerState) + '</b></div>' +
        '<div><span>GTM event delivery</span><b>' + esc(active ? item.gtmRoute : 'Not connected') + '</b></div>';
      const primaryAction = active ? (ga4ServerConnected ? 'manage' : 'configure-ga4-s2s') : 'reconnect';
      const primaryLabel = active ? (ga4ServerConnected ? 'Manage' : 'Add API secret') : 'Reconnect';
      const footerCopy = active
        ? (ga4ServerConnected ? 'GA4 browser events, GA4 server-side events, and GTM events are active separately.' : 'GA4 browser events and GTM events are active separately. Add an API secret to send GA4 server-side events.')
        : inactiveMessage;
      return '<section class="aa-channel-card' + (active ? ' is-active' : ' is-off' ) + '">' +
        '<header><span class="aa-channel-icon ' + channel + '">' + channelIcon(channel) + '</span><div><h2>' + channelTitle(channel) + '</h2><p>' + esc(active ? item.source : inactiveMessage) + '</p></div>' + status(item.state) + '</header>' +
        '<div class="aa-identifiers">' + identifiers + '</div>' +
        '<dl class="aa-state-list">' + stateRows + '</dl>' +
        '<footer><small>' + esc(footerCopy) + '</small><div><button class="btn btn-default" type="button" data-aa-action="' + primaryAction + '" data-aa-channel="' + channel + '">' + primaryLabel + '</button></div></footer>' +
      '</section>';
    };
    const eventDelivery = (event) => {
      if (metaConnection.serverConnected) return event.delivery;
      if (event.id === 'purchase') return metaConnection.status === 'no_pixel' ? 'Meta not sent · No Pixel detected' : 'Browser event · Meta CAPI not connected';
      if (event.id === 'refund') return 'Meta not sent · CAPI not connected';
      return event.delivery;
    };
    const eventNote = metaConnection.serverConnected
      ? 'Shopify storefront keeps browsing, product, search and cart events. BestCheckout owns the checkout journey. When browser and server events are both used, Purchase is counted once per order.'
      : metaConnection.status === 'no_pixel'
        ? 'Shopify storefront keeps browsing, product, search and cart events. BestCheckout owns the checkout journey. No Meta events are sent until a storefront Pixel is detected.'
        : 'Shopify storefront keeps browsing, product, search and cart events. BestCheckout owns the checkout journey. Browser Pixel sends checkout events now. Add an access token before Meta server-side Purchase and refund events are sent.';
    const googleStreamsNote = localize('GA4 and GTM receive their own event streams from BestCheckout.');
    const ga4S2SNote = ga4S2SConnected(a.google) && a.google.state === 'Active'
      ? localize('GA4 browser events, GA4 server-side events, and GTM events are active separately.')
      : localize('GA4 browser events and GTM events are active separately. Add an API secret to send GA4 server-side events.');
    const eventRows = a.events.map((event) =>
      '<tr><td><code>' + esc(event.id) + '</code><span>' + esc(event.label) + '</span></td><td>' + esc(event.meta) + '</td><td><code>' + esc(event.ga4) + '</code></td><td><code>' + esc(event.gtm) + '</code></td><td>' + esc(eventDelivery(event)) + '</td></tr>'
    ).join('');
    const styles = `
      .aa-page{display:grid;gap:18px;max-width:1120px}.aa-overview{display:grid;gap:18px;align-items:center;padding:20px;border:1px solid #cce5d9;border-radius:12px;background:linear-gradient(135deg,#f1faf5 0%,#f8fcff 100%)}.aa-overview-main{display:flex;gap:12px;align-items:flex-start}.aa-overview-icon,.aa-channel-icon{display:grid;place-items:center;flex:none}.aa-overview-icon{width:38px;height:38px;border-radius:10px;color:#137a48;background:#d8f1e3}.aa-overview h2,.aa-channel-card h2{margin:0;color:var(--ink);font-size:16px;line-height:1.35}.aa-overview p,.aa-channel-card header p{margin:4px 0 0;color:var(--ink-muted);font-size:12px;line-height:1.5}.aa-overview-meta{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}.aa-overview-meta span{padding:4px 8px;border:1px solid #d7e8df;border-radius:999px;color:#477260;background:#fff;font-size:11px;font-weight:600}.aa-channel-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.aa-channel-card{overflow:hidden;border:1px solid var(--hair);border-radius:12px;background:#fff}.aa-channel-card.is-active{border-color:#cde5d8}.aa-channel-card>header{display:grid;grid-template-columns:38px minmax(0,1fr) auto;gap:10px;align-items:start;padding:17px 17px 14px;border-bottom:1px solid #eef1f4}.aa-channel-icon{width:38px;height:38px;border-radius:10px}.aa-channel-icon.meta{color:#1466d9;background:#eaf2ff}.aa-channel-icon.google{color:#3374d9;background:#edf5ff}.aa-status{display:inline-flex;align-items:center;gap:6px;padding:4px 8px;border-radius:999px;color:#8a6108;background:#fff6dc;font-size:11px;font-weight:700;white-space:nowrap}.aa-status i{width:6px;height:6px;border-radius:50%;background:#b88719}.aa-status.active{color:#167447;background:#e6f6ec}.aa-status.active i{background:#1a9b56}.aa-status.browser-only{color:#185e9d;background:#eaf4ff}.aa-status.browser-only i{background:#3585d6}.aa-status.attention{color:#aa5410;background:#fff0df}.aa-status.attention i{background:#d97706}.aa-identifiers{display:flex;flex-wrap:wrap;gap:8px;padding:14px 17px 4px}.aa-id{display:flex;align-items:center;gap:7px;padding:6px 8px;border:1px solid #e7ebef;border-radius:7px;background:#fafbfc}.aa-id span{color:var(--ink-muted);font-size:11px}.aa-id strong{color:var(--ink);font-size:12px;letter-spacing:.01em}.aa-state-list{display:grid;gap:0;margin:8px 17px 12px}.aa-state-list>div{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:8px 0;border-bottom:1px solid #f0f2f4}.aa-state-list>div:last-child{border-bottom:0}.aa-state-list span{color:var(--ink-muted);font-size:12px}.aa-state-list b{max-width:62%;color:var(--ink);font-size:12px;font-weight:600;line-height:1.35;text-align:right}.aa-channel-card footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 17px;border-top:1px solid #eef1f4;background:#fbfcfd}.aa-channel-card footer small{max-width:46%;color:var(--ink-muted);font-size:11px;line-height:1.4}.aa-channel-card footer>div{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:7px}.aa-channel-card .btn{height:32px;font-size:12px}.aa-event-coverage{overflow:hidden;border:1px solid var(--hair);border-radius:12px;background:#fff}.aa-event-coverage-head{display:grid;gap:3px;padding:16px 18px}.aa-event-coverage-head strong{color:var(--ink);font-size:14px}.aa-event-coverage-head small{color:var(--ink-muted);font-size:12px;line-height:1.45}.aa-event-note{display:flex;gap:10px;margin:0 18px 14px;padding:10px 11px;border:1px solid #dbe8fb;border-radius:8px;color:#365675;background:#f7faff;font-size:12px;line-height:1.5}.aa-event-note svg{flex:none;margin-top:1px}.aa-event-table{width:100%;border-collapse:collapse;border-top:1px solid #edf0f3}.aa-event-table th,.aa-event-table td{padding:10px 16px;border-bottom:1px solid #edf0f3;color:var(--ink-body);font-size:12px;text-align:left;vertical-align:top}.aa-event-table th{color:var(--ink-muted);background:#fafbfc;font-size:11px;font-weight:650}.aa-event-table td:first-child{display:grid;gap:4px}.aa-event-table code{width:max-content;max-width:100%;overflow:hidden;padding:2px 4px;border-radius:4px;color:#3e5774;background:#eff3f7;font:11px/1.25 ui-monospace,Menlo,Consolas,monospace;text-overflow:ellipsis;white-space:nowrap}.aa-modal-list{display:grid;gap:9px;margin:4px 0}.aa-modal-list>div{display:flex;justify-content:space-between;gap:16px;padding-bottom:9px;border-bottom:1px solid #edf0f3;color:var(--ink-muted);font-size:12px}.aa-modal-list>div:last-child{border-bottom:0}.aa-modal-list b{color:var(--ink);font-weight:600;text-align:right}.aa-modal-note{margin:14px 0 0;padding:10px 11px;border:1px solid #dbe8fb;border-radius:8px;background:#f7faff;color:#365675;font-size:12px;line-height:1.5}.aa-token-field{display:grid;gap:7px;margin-top:14px;color:var(--ink);font-size:12px;font-weight:650}.aa-token-field .input{width:100%;height:38px}.aa-disconnect{border:0;background:transparent;color:var(--err);font:inherit;font-size:12px;font-weight:650;cursor:pointer}@media(max-width:860px){.aa-channel-grid{grid-template-columns:1fr}}@media(max-width:620px){.aa-overview,.aa-channel-card footer{grid-template-columns:1fr;display:grid}.aa-channel-card footer small{max-width:none}.aa-channel-card footer>div{justify-content:flex-start}.aa-event-table th:nth-child(2),.aa-event-table td:nth-child(2){display:none}.aa-event-table th,.aa-event-table td{padding:9px 11px}}
    `;
    paint(
      '<style>' + styles + '</style>' +
      '<div class="aa-page">' +
        pageHead('Advertising & analytics', 'Keep your checkout conversion data connected to Meta and Google.') +
        '<section class="aa-overview"><div class="aa-overview-main"><span class="aa-overview-icon">' + I.analytics + '</span><div><h2>Automatic setup is active</h2><p>Existing verified configuration is used automatically for new BestCheckout sessions.</p><div class="aa-overview-meta"><span>' + esc(connectedChannelText) + '</span>' + (metaOverview ? '<span>' + esc(metaOverview) + '</span>' : '') + '</div></div></div></section>' +
        '<div class="aa-channel-grid">' + card('meta') + card('google') + '</div>' +
        '<section class="aa-event-coverage" id="aa-event-coverage"><div class="aa-event-coverage-head"><strong>Events sent by BestCheckout</strong><small>Event mapping is managed automatically. You never need to select individual checkout events.</small></div><div class="aa-event-note">' + I.info + '<span>' + esc(localize(eventNote) + ' ' + googleStreamsNote + ' ' + ga4S2SNote) + '</span></div><div class="tbl-wrap"><table class="aa-event-table"><thead><tr><th>BestCheckout event</th><th>Meta</th><th>GA4</th><th>GTM</th><th>Delivery</th></tr></thead><tbody>' + eventRows + '</tbody></table></div></section>' +
      '</div>',
      false
    );

    const configureCapi = (existingToken) => {
      const item = a.meta;
      const connection = resolveMetaConnection(item);
      if (connection.canConnect === false) {
        modal({
          title: 'Manage CAPI',
          width: 520,
          body: '<p class="muted" style="margin:0;font-size:12.5px;line-height:1.55">' + esc(connection.status === 'multiple' ? 'A unique storefront Pixel is required before server events can be enabled.' : 'No Meta Pixel was detected on the storefront.') + '</p>',
          okText: 'Done',
          onOk: function (_, close) { close(); },
        });
        return;
      }
      const replacing = Boolean(existingToken);
      const dialog = modal({
        title: replacing ? 'Replace Conversions API access token' : 'Add Conversions API access token',
        width: 540,
        body: '<p class="muted" style="margin:0 0 14px;font-size:12.5px;line-height:1.55">Paste the access token from Meta Events Manager. This is optional: browser events keep sending if you leave it blank.</p><div class="aa-modal-list"><div><span>Detected storefront Pixel</span><b>' + esc(connection.detected[0]) + '</b></div><div><span>Browser Pixel</span><b>' + esc(connection.browser) + '</b></div></div><label class="aa-token-field"><span>Conversions API access token</span><input class="input" type="text" autocomplete="off" spellcheck="false" data-capi-token placeholder="Paste access token" value="' + esc(existingToken || '') + '" /></label><p class="aa-modal-note">You can view and copy the saved access token in Manage CAPI.</p>',
        okText: replacing ? 'Update and verify' : 'Save and verify',
        onOk: function (m, close) {
          const input = m.querySelector('[data-capi-token]');
          const token = input ? input.value.trim() : '';
          if (!token) {
            if (input) input.focus();
            toast('Please enter a Conversions API access token.', 'warning');
            return;
          }
          item.manualCapi = { valid: true, pixelId: connection.detected[0], token };
          close();
          renderAdvertisingAnalytics();
          toast(replacing ? 'Access token updated. Server events remain connected for the detected Pixel.' : 'Access token saved. Server events are connected for the detected Pixel.');
        },
      });
      const tokenInput = dialog.m.querySelector('[data-capi-token]');
      if (tokenInput) tokenInput.focus();
    };
    const configureGa4S2S = (existingSecret) => {
      const item = a.google;
      const replacing = Boolean(existingSecret);
      const dialog = modal({
        title: replacing ? 'Replace GA4 Measurement Protocol API secret' : 'Add GA4 Measurement Protocol API secret',
        width: 540,
        body: '<p class="muted" style="margin:0 0 14px;font-size:12.5px;line-height:1.55">This enables GA4 server-side events through Measurement Protocol.</p><div class="aa-modal-list"><div><span>GA4 measurement ID</span><b>' + esc(item.ga4Id) + '</b></div><div><span>GA4 event delivery</span><b>' + esc(item.ga4Route) + '</b></div></div><label class="aa-token-field"><span>API secret (Measurement Protocol)</span><input class="input" type="password" autocomplete="off" spellcheck="false" data-ga4-api-secret placeholder="Paste API secret" /></label>',
        okText: replacing ? 'Update and verify' : 'Save and verify',
        onOk: function (m, close) {
          const input = m.querySelector('[data-ga4-api-secret]');
          const apiSecret = input ? input.value.trim() : '';
          if (!apiSecret) {
            if (input) input.focus();
            toast('Please enter a Measurement Protocol API secret.', 'warning');
            return;
          }
          item.measurementProtocol = { valid: true, apiSecret };
          close();
          renderAdvertisingAnalytics();
          toast(replacing ? 'Measurement Protocol API secret updated. GA4 server-side events remain connected.' : 'Measurement Protocol API secret saved. GA4 server-side events are connected.');
        },
      });
      const apiSecretInput = dialog.m.querySelector('[data-ga4-api-secret]');
      if (apiSecretInput) apiSecretInput.focus();
    };
    const openConnection = (channel) => {
      if (channel === 'meta') {
        const item = a.meta;
        const connection = resolveMetaConnection(item);
        const rows = '<div><span>Detected storefront Pixel</span><b>' + esc(connection.detected.length === 1 ? connection.detected[0] : connection.detected.length + ' Pixels') + '</b></div>' +
          '<div><span>Browser Pixel</span><b>' + esc(connection.browser) + '</b></div>' +
          '<div><span>Pixel match</span><b>' + esc(connection.match) + '</b></div>' +
          '<div><span>Conversions API</span><b>' + esc(connection.server) + '</b></div>' +
          (connection.serverConnected ? '<div><span>Server event source</span><b>' + esc(connection.credentialSource) + '</b></div>' : '');
        const tokenField = item.manualCapi && item.manualCapi.token
          ? '<label class="aa-token-field"><span>Conversions API access token</span><input class="input" type="text" readonly autocomplete="off" spellcheck="false" value="' + esc(item.manualCapi.token) + '" data-capi-token-display /></label><p class="aa-modal-note">Select the access token to copy it.</p>'
          : '';
        const dialog = modal({
          title: 'Manage CAPI',
          width: 540,
          body: '<p class="muted" style="margin:0 0 14px;font-size:12.5px;line-height:1.55">' + esc(connection.source || 'Browser Pixel is active. Add an access token to send server events.') + '</p><div class="aa-modal-list">' + rows + '</div>' + tokenField,
          okText: 'Done',
          onOk: function (_, close) { close(); },
          extraLeft: connection.serverConnected ? '<div class="flex gap-2">' + (item.manualCapi && item.manualCapi.token ? '<button type="button" class="btn btn-default" data-replace-token>Replace access token</button>' : '') + '<button type="button" class="aa-disconnect" data-disc>Disconnect server events</button></div>' : '',
          onExtra: function (_, close) {
            close();
            confirm({
              title: 'Disconnect server events?',
              content: 'Disconnecting server events keeps the Browser Pixel active.',
              okText: 'Disconnect',
              danger: true,
              onOk: function () {
                item.silentExistingCapi = { valid: false, pixelId: '' };
                item.manualCapi = { valid: false, pixelId: '', token: '' };
                item.authorization = { status: 'Not connected', authorizedPixelIds: [] };
                item.source = '';
                renderAdvertisingAnalytics();
                toast('Browser Pixel is active. Add an access token to send server events.');
              },
            });
          },
        });
        const savedTokenInput = dialog.m.querySelector('[data-capi-token-display]');
        if (savedTokenInput) {
          savedTokenInput.addEventListener('focus', () => savedTokenInput.select());
          savedTokenInput.addEventListener('click', () => savedTokenInput.select());
        }
        const replaceTokenButton = dialog.m.querySelector('[data-replace-token]');
        if (replaceTokenButton) replaceTokenButton.onclick = () => {
          dialog.close();
          configureCapi(item.manualCapi.token);
        };
        return;
      }
      const item = a[channel];
      const active = isActive(channel);
      const ga4ServerConnected = ga4S2SConnected(item) && active;
      const googleConfigNote = localize('Google measurement and container IDs are read from the active configuration.') + ' ' + googleStreamsNote + ' ' + (ga4ServerConnected ? localize('GA4 browser events, GA4 server-side events, and GTM events are active separately.') : localize('GA4 browser events and GTM events are active separately. Add an API secret to send GA4 server-side events.'));
      const rows = channel === 'meta'
        ? '<div><span>Pixel</span><b>' + esc(item.pixelId) + '</b></div><div><span>Browser events</span><b>' + esc(item.browser) + '</b></div><div><span>Server events</span><b>' + esc(item.server) + '</b></div>'
        : '<div><span>GA4 measurement ID</span><b>' + esc(item.ga4Id) + '</b></div><div><span>GA4 event delivery</span><b>' + esc(item.ga4Route) + '</b></div><div><span>GA4 server events</span><b>' + esc(ga4ServerConnected ? 'Server events connected' : 'Needs API secret') + '</b></div><div><span>API secret (Measurement Protocol)</span><b>' + esc(ga4ServerConnected ? 'Configured' : 'Needs API secret') + '</b></div><div><span>GTM container</span><b>' + esc(item.gtmId) + '</b></div><div><span>GTM event delivery</span><b>' + esc(item.gtmRoute) + '</b></div>';
      const dialog = modal({
        title: channelTitle(channel) + ' connection',
        width: 520,
        body: '<p class="muted" style="margin:0 0 14px;font-size:12.5px;line-height:1.55">' + esc(item.source) + '</p><div class="aa-modal-list">' + rows + '</div><p class="aa-modal-note">' + esc(googleConfigNote) + '</p>',
        okText: 'Done',
        onOk: function (_, close) { close(); },
        extraLeft: active ? '<div class="flex gap-2"><button type="button" class="btn btn-default" data-manage-ga4-s2s>' + (ga4ServerConnected ? 'Manage API secret' : 'Add API secret') + '</button><button type="button" class="aa-disconnect" data-disc>Disconnect</button></div>' : '',
        onExtra: function (_, close) {
          close();
          confirm({
            title: 'Disconnect ' + channelTitle(channel) + '?',
            content: 'Disconnecting this destination will stop sending new BestCheckout checkout events. This does not resend or change past orders.',
            okText: 'Disconnect',
            danger: true,
            onOk: function () {
              item.state = 'Not connected';
              item.testState = 'Not connected';
              renderAdvertisingAnalytics();
              toast(channelTitle(channel) + ' is disconnected in this prototype.');
            },
          });
        },
      });
      const manageGa4S2SButton = dialog.m.querySelector('[data-manage-ga4-s2s]');
      if (manageGa4S2SButton) manageGa4S2SButton.onclick = () => {
        dialog.close();
        configureGa4S2S(item.measurementProtocol && item.measurementProtocol.apiSecret);
      };
    };
    root.querySelectorAll('[data-aa-action]').forEach((button) => {
      button.onclick = () => {
        const action = button.getAttribute('data-aa-action');
        const channel = button.getAttribute('data-aa-channel');
        if (action === 'manage-meta') { openConnection('meta'); return; }
        if (action === 'configure-capi') { configureCapi(); return; }
        if (action === 'configure-ga4-s2s') { configureGa4S2S(); return; }
        if (action === 'manage') { openConnection(channel); return; }
        if (action === 'reconnect') {
          a[channel].state = 'Active';
          a[channel].source = 'Connected automatically from your existing setup';
          renderAdvertisingAnalytics();
          toast(channelTitle(channel) + ' is active for new checkout sessions.');
          return;
        }
      };
    });
  }

  // ===========================================================================
  // ADVERTISING & ANALYTICS V2 — three independent configuration adapters
  // Meta, GA4 and GTM map to separate BestShopio configuration APIs. Runtime
  // storefront detection is deliberately kept outside saved credentials.
  // ===========================================================================
  // ===================== INTEGRATIONS =====================
  // One place for every external tool that receives BestCheckout events: ad
  // and analytics tags (Meta, GA4, GTM, Trybe), Klaviyo, and custom pixels.
  // Tag rows follow the live Ad data item model: one row per destination ID,
  // detected rows cannot be deleted, and only one row per channel may hold a
  // server credential (the Primary row used for server Purchase).
  let igSub = '';
  const IG_LIMITS = { meta: 10, ga4: 10, gtm: 10, trybe: 2 };
  const IG_TRYBE_MANUAL_LIMIT = 1;
  const IG_TRYBE_PIXEL = /\b(px_[a-zA-Z0-9_-]{6,})\b/;
  const IG_PIXEL_TEMPLATE = [
    '// Step 1: Paste JavaScript only, without <script> tags.',
    '// Initialize your tracking tool or add standalone code here.',
    '',
    '// Step 2 (optional): Uncomment the next 3 lines to log all standard events.',
    "// analytics.subscribe('all_standard_events', (event) => {",
    '  // console.log(event.name);',
    '// });',
    '// To track purchases only, replace all_standard_events with purchase.',
  ].join('\n');
  const IG_ICON = {
    // Official brand marks: Meta brand resources, Google gstatic product icons, Trybe / Aimerce sites, Klaviyo flag from the live admin.
    meta: () => '<img src="assets/integrations/meta.svg" alt="">',
    ga4: () => '<img src="assets/integrations/ga4.svg" alt="">',
    gtm: () => '<img src="assets/integrations/gtm.svg" alt="">',
    trybe: () => '<img src="assets/integrations/trybe.png" alt="">',
    klaviyo: () => '<img src="assets/integrations/klaviyo.svg" alt="">',
    pixels: () => '<span class="ig-glyph ig-glyph-code">&lt;/&gt;</span>',
    aimerce: () => '<img src="assets/integrations/aimerce.svg" alt="">',
    tiktok: () => '<img src="assets/integrations/tiktok.svg" alt="">',
    pinterest: () => '<img src="assets/integrations/pinterest.svg" alt="">',
    snapchat: () => '<img src="assets/integrations/snapchat.png" alt="">',
  };
  const IG_TAGS = {
    meta: {
      title: 'Meta Pixel & Conversions API',
      desc: 'Send checkout browser events to every listed Pixel. Manually add an Access Token on one Pixel to enable Conversions API as Primary. Tokens are never auto-detected.',
      idLabel: 'Pixel ID', nameLabel: 'Pixel name', credLabel: 'Conversions API', unit: 'Pixel', units: 'Pixels',
      addLabel: 'Add Pixel', addTitle: 'Add Pixel', editTitle: 'Edit Pixel',
      namePh: 'Please enter a pixel name', idPh: 'Paste Pixel ID', idErr: 'Please enter a Pixel ID.',
      credHelp: 'Paste an Access Token to also send completed purchases (Purchase) from the server. Leave blank to keep browser events only.',
      credPh: 'Paste access token',
      empty: 'No Pixel detected on your Shopify storefront. Add one manually.',
      deleteTitle: 'Delete this Pixel?', deleteBody: 'This Pixel will be removed from the list. Checkout events will no longer be sent to this ID.',
      detectedNote: 'Detected Pixel IDs come from your Shopify storefront and cannot be edited. You can still rename the row and paste an Access Token.',
      removeTitle: 'Remove Conversions API?', removeBody: 'This keeps the detected Pixel and only removes the Access Token.',
      toast: { added: 'Pixel added.', updated: 'Pixel updated.', primary: 'Access Token saved. This combination is now Primary.', deleted: 'Pixel deleted.', removed: 'Access Token removed.' },
    },
    ga4: {
      title: 'Google Analytics 4',
      desc: 'Send checkout browser events to every listed Measurement ID. Manually add an API secret on one Measurement ID to enable Measurement Protocol as Primary. Secrets are never auto-detected.',
      idLabel: 'Measurement ID', nameLabel: 'Measurement name', credLabel: 'Measurement Protocol', unit: 'Measurement ID', units: 'Measurement IDs',
      addLabel: 'Add Measurement ID', addTitle: 'Add Measurement ID', editTitle: 'Edit Measurement ID item',
      namePh: 'Please enter a measurement name', idPh: 'G-XXXXXXXX', idErr: 'Please enter a Measurement ID.',
      credHelp: 'Paste an API Secret to also send completed purchases (purchase) from the server. Leave blank to keep browser events only.',
      credPh: 'Paste API secret',
      empty: 'No Measurement ID detected on your Shopify storefront. Add one manually.',
      deleteTitle: 'Delete this Measurement ID?', deleteBody: 'This Measurement ID will be removed from the list. Checkout events will no longer be sent to this ID.',
      idFormat: /^G-[A-Z0-9]+$/i, idFormatErr: 'Enter a valid GA4 Measurement ID (G- followed by letters and numbers).',
      detectedNote: 'Detected Measurement IDs come from your Shopify storefront and cannot be edited. You can still rename the row and paste an API Secret.',
      removeTitle: 'Remove Measurement Protocol?', removeBody: 'This keeps the detected Measurement ID and only removes the API Secret.',
      toast: { added: 'Measurement ID added.', updated: 'Measurement ID updated.', primary: 'API secret saved. This combination is now Primary.', deleted: 'Measurement ID deleted.', removed: 'API secret removed.' },
    },
    gtm: {
      title: 'Google Tag Manager',
      desc: 'Send checkout browser events to every listed GTM container.',
      idLabel: 'Container ID', nameLabel: 'Container name', credLabel: '', unit: 'container', units: 'containers',
      addLabel: 'Add Container', addTitle: 'Add Container', editTitle: 'Edit Container',
      note: 'Keep one primary GTM container to avoid duplicate Meta, GA4, or Ads tags.',
      namePh: 'Please enter a container name', idPh: 'GTM-XXXXXX', idErr: 'Please enter a Container ID.',
      empty: 'No GTM container detected on your Shopify storefront. Add one manually.',
      deleteTitle: 'Delete this Container?', deleteBody: 'This Container will be removed from the list. Checkout events will no longer be sent to this ID.',
      idFormat: /^GTM-[A-Z0-9]+$/i, idFormatErr: 'Enter a valid Container ID (GTM-XXXXXX)',
      toast: { added: 'Container added.', updated: 'GTM configuration saved.', deleted: 'Container deleted.' },
    },
    trybe: {
      title: 'Trybe Pixel & Orders API',
      desc: 'Install Trybe on Shopify first. BestCheckout cannot detect the Pixel or Orders API key from the Shopify install. Go to Trybe and add a Pixel manually.',
      idLabel: 'Pixel code', nameLabel: 'Name', credLabel: 'Orders API', unit: 'Pixel', units: 'Pixels',
      addLabel: 'Add Trybe Pixel', addTitle: 'Add Trybe Pixel', editTitle: 'Edit Trybe Pixel',
      namePh: 'Enter a name', snippet: true,
      snippetPh: 'Paste the Trybe Pixel JavaScript from the Brand Portal', snippetErr: 'Paste the Trybe Pixel JavaScript snippet',
      credHelp: 'Paste the private Orders API key manually so BestCheckout can also send completed purchases to Trybe from the server. This key is never auto-detected.',
      credPh: 'Paste the Orders API key from Trybe Brand Portal',
      empty: 'No Trybe Pixel yet. Add the Pixel you created for BestCheckout in Trybe.',
      deleteTitle: 'Delete this Trybe Pixel?', deleteBody: 'This Trybe Pixel will be removed from the list. Checkout events will no longer be sent to this Pixel.',
      toast: { added: 'Trybe Pixel added.', updated: 'Trybe Pixel updated.', deleted: 'Trybe Pixel deleted.' },
      noDetect: true,
    },
  };

  const IG_STYLES =
    '.ig-page{display:grid;gap:16px;max-width:1080px}.ig-page>.flex{margin-bottom:0}' +
    '.ig-head{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px 12px}.ig-head-sub{grid-column:1/-1;max-width:860px;margin-left:44px;font-size:13px;line-height:1.5}.ig-head-act{display:flex;grid-row:1;grid-column:2;align-items:center;gap:8px}.ig-head a{color:var(--brand)}.ig-head a:hover{text-decoration:underline}' +
    '.ig-card>.ig-scroll:first-child .ig-table{border-top:0}.ig-card>.ig-empty:first-child{border-top:0}.ig-card>.ig-note:first-child{margin-top:14px}' +
    '.ig-card{overflow:hidden;border:1px solid var(--hair);border-radius:12px;background:#fff}' +
    '.ig-card-head{display:grid;gap:3px;padding:16px 18px 12px}.ig-card-head strong{color:var(--ink);font-size:14px}.ig-card-head small{color:var(--ink-muted);font-size:12px;line-height:1.5}' +
    '.ig-link{padding:0;border:0;background:none;color:var(--brand);font:inherit;cursor:pointer}.ig-link:hover{text-decoration:underline}' +
    '.ig-row{display:grid;grid-template-columns:40px minmax(0,1fr) auto auto;gap:14px;align-items:center;width:100%;padding:13px 18px;border:0;border-top:1px solid #eef1f4;background:#fff;text-align:left;cursor:pointer}.ig-row:hover{background:#fafbfc}' +
    '.ig-row-copy{display:grid;gap:3px;min-width:0}.ig-row-copy strong{color:var(--ink);font-size:13.5px}.ig-row-copy small{color:var(--ink-muted);font-size:12px;line-height:1.45}' +
    '.ig-row-meta{display:flex;flex-wrap:wrap;gap:4px;color:var(--ink-body);font-size:12px}.ig-row-meta em{font-style:normal;color:#aab2bd}' +
    '.ig-row .btn{height:32px;font-size:12px}' +
    '.ig-ico{display:grid;place-items:center;width:40px;height:40px;border-radius:10px;flex:none;background:#fff;border:1px solid var(--hair);overflow:hidden}.ig-ico img{display:block;width:24px;height:24px}.ig-ico.ga4 img,.ig-ico.gtm img{width:26px;height:26px}.ig-ico.klaviyo,.ig-ico.aimerce{border:0;background:none}.ig-ico.klaviyo img,.ig-ico.aimerce img{width:40px;height:40px}.ig-ico.pixels{color:#475467;background:#f2f4f7;border:0}.ig-ico.snapchat{background:#fffc00;border:0}.ig-ico.snapchat img{width:28px;height:28px}' +
    '.ig-tabs{overflow-x:auto;overflow-y:hidden}.ig-tabs .tab{flex:none;white-space:nowrap}.ig-tabs .tab:focus-visible,.ig-row:focus-visible,.ig-tile:focus-visible,.ig-cat-btn:focus-visible{outline:2px solid var(--brand);outline-offset:-2px}' +
    '.ig-row-title{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;min-width:0}.ig-cat{display:inline-flex;align-items:center;padding:1px 7px;border-radius:999px;background:#f2f4f7;color:#5d6b7e;font-size:11px;font-weight:600;line-height:18px;white-space:nowrap}' +
    '.ig-card-head-row{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.ig-card-head-row>div{display:grid;gap:3px;min-width:0}.ig-card-head-row>.btn{flex:none;height:32px;font-size:12.5px}' +
    '.ig-empty-state{display:grid;justify-items:center;gap:6px;padding:36px 18px;border-top:1px solid #eef1f4;text-align:center}.ig-empty-state strong{color:var(--ink);font-size:14px}.ig-empty-state small{max-width:440px;color:var(--ink-muted);font-size:12.5px;line-height:1.5}.ig-empty-state .btn{margin-top:8px}' +
    '.ig-browse{display:grid;grid-template-columns:208px minmax(0,1fr)}.ig-cats{display:flex;flex-direction:column;gap:2px;padding:14px 10px;border-right:1px solid var(--hair);background:#fcfcfd}' +
    '.ig-cat-btn{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border:0;border-radius:8px;background:none;color:var(--ink-body);font-size:13px;text-align:left;cursor:pointer}.ig-cat-btn em{color:var(--ink-muted);font-size:12px;font-style:normal}.ig-cat-btn:hover{background:#f2f4f7}.ig-cat-btn.active{background:#eaf2ff;color:var(--brand);font-weight:600}.ig-cat-btn.active em{color:var(--brand)}.ig-cat-group{padding:12px 10px 4px;color:var(--ink-muted);font-size:11px;font-weight:700;letter-spacing:.02em}' +
    '.ig-browse-main{display:grid;align-content:start;gap:16px;min-width:0;padding:16px 18px 18px}.ig-browse-results{display:grid;gap:16px}.ig-search{position:relative}.ig-search svg{position:absolute;top:50%;left:11px;z-index:3;color:#98a2b3;transform:translateY(-50%);pointer-events:none}.ig-search:focus-within svg{color:var(--brand)}.ig-search input{width:100%;height:36px;padding-left:34px}' +
    '.ig-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}' +
    '.ig-tile{display:flex;flex-direction:column;gap:10px;padding:14px;border:1px solid var(--hair);border-radius:12px;background:#fff;cursor:pointer;transition:border-color .15s,box-shadow .15s}.ig-tile:hover{border-color:#c9d5e6;box-shadow:0 2px 8px rgba(16,24,40,.06)}.ig-tile.soon{cursor:default}.ig-tile.soon:hover{border-color:var(--hair);box-shadow:none}' +
    '.ig-tile-head{display:flex;align-items:center;gap:10px;min-width:0}.ig-tile-name{display:grid;gap:3px;min-width:0}.ig-tile-name strong{color:var(--ink);font-size:13.5px;line-height:1.3}.ig-tile-name .ig-cat{justify-self:start}' +
    '.ig-tile p{display:-webkit-box;flex:1;margin:0;overflow:hidden;color:var(--ink-muted);font-size:12px;line-height:1.5;-webkit-box-orient:vertical;-webkit-line-clamp:2}.ig-tile-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:30px}.ig-tile-foot .btn{flex:none;height:30px;font-size:12px}.ig-tile-status{display:flex;flex-wrap:wrap;gap:6px;min-width:0}' +
    '.ig-no-result{padding:28px 0;color:var(--ink-muted);font-size:13px;text-align:center}' +
    '.ig-missing{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;padding:11px 12px;border-radius:8px;background:#f7f9fb;color:var(--ink-body);font-size:12.5px;line-height:1.5}.ig-missing svg{flex:none;color:#667085}' +
    '.ig-step{display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px;padding:12px 18px;border-top:1px solid #eef1f4}.ig-step-copy{display:grid;gap:3px;min-width:0}.ig-step-copy strong{color:var(--ink);font-size:13px}.ig-step-copy small{color:var(--ink-muted);font-size:12px;line-height:1.5}.ig-step-copy .ig-step-meta{color:var(--ink-body)}' +
    '.ig-step-dot{display:grid;place-items:center;width:20px;height:20px;margin-top:1px;border:1.5px solid #cfd5dd;border-radius:50%;color:#fff}.ig-step-dot.ok{border-color:#1a9b56;background:#1a9b56}' +
    '.ig-toggle-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:16px 18px 14px}.ig-toggle-head>div{display:grid;gap:3px}.ig-toggle-head strong{color:var(--ink);font-size:14px}.ig-toggle-head small{max-width:720px;color:var(--ink-muted);font-size:12px;line-height:1.5}' +
    '.ig-switch{flex:none;padding:0;border:0;background:none;cursor:pointer}.ig-plain{color:var(--ink-muted);font-size:12px}' +
    '.ig-snippet{margin:12px 0 0;padding:12px 14px;border:1px solid var(--hair);border-radius:8px;background:#fafbfc;color:#1f2937;font:12px/1.6 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere}' +
    '.ig-row-meta .ig-row-warn{color:#8a4b0a}' +
    '.ig-cell-sub{display:block;margin-top:2px;color:var(--ink-muted);font-size:12px}' +
    '.ig-foot-note{padding:11px 18px;border-top:1px solid #edf0f3;color:var(--ink-muted);font-size:12px;line-height:1.5}' +
    '.ig-list{margin:0;padding:0 18px 6px;list-style:none}.ig-list li{display:grid;gap:3px;padding:10px 0;border-top:1px solid #eef1f4;color:var(--ink-muted);font-size:12px;line-height:1.5}.ig-list li strong{color:var(--ink);font-size:13px}.ig-list li>span,.ig-list li>code{display:inline}.ig-list code{font:11.5px ui-monospace,Menlo,Consolas,monospace;color:#344054}' +
    '.ig-glyph{font-weight:800;font-size:16px;line-height:1}.ig-glyph-code{font:700 13px/1 ui-monospace,Menlo,Consolas,monospace}' +
    '.ig-status{display:inline-flex;align-items:center;gap:6px;padding:4px 8px;border-radius:999px;color:#6b7280;background:#f4f5f7;font-size:11px;font-weight:700;white-space:nowrap}.ig-status i{width:6px;height:6px;border-radius:50%;background:#8a94a6}.ig-status.active{color:#167447;background:#e6f6ec}.ig-status.active i{background:#1a9b56}.ig-status.detected{color:#167443;background:#e9f8ef}.ig-status.detected i{background:currentColor}' +
    '.ig-tool{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:12px;align-items:start;padding:17px 18px 15px}.ig-tool h2{margin:0;color:var(--ink);font-size:16px;line-height:1.35}.ig-tool p{margin:4px 0 0;color:var(--ink-muted);font-size:12px;line-height:1.5}.ig-tool-actions{display:flex;align-items:center;gap:10px}.ig-tool-actions .btn{height:32px;font-size:12.5px}' +
    '.ig-table{width:100%;border-collapse:collapse;border-top:1px solid var(--hair)}.ig-table th,.ig-table td{padding:12px 16px;border-bottom:1px solid var(--hair);color:var(--ink-body);font-size:13px;text-align:left;vertical-align:middle}.ig-table th{color:var(--ink);background:#f6f8fb;font-size:13px;font-weight:600;white-space:nowrap}.ig-table tbody tr:hover td{background:#fafbfc}.ig-table tbody tr:last-child td{border-bottom:0}.ig-table td.ig-act,.ig-table th.ig-act{text-align:right;white-space:nowrap}' +
    '.ig-table code,.ig-mono{font:12px/1.3 ui-monospace,Menlo,Consolas,monospace;color:#344054}' +
    '.ig-check{display:inline-flex;align-items:center;gap:7px;color:var(--ink);font-size:13px;cursor:pointer}.ig-check input{width:15px;height:15px;margin:0;accent-color:var(--brand)}' +
    '.ig-icon-btn{display:inline-grid;place-items:center;width:28px;height:28px;margin-left:4px;padding:0;border:0;border-radius:6px;background:none;color:#667085;cursor:pointer}.ig-icon-btn:hover{background:#f2f4f7;color:var(--ink)}.ig-icon-btn[disabled]{opacity:.35;cursor:not-allowed;background:none}' +
    '.ig-empty{padding:36px 18px;border-top:1px solid #eef1f4;color:var(--ink-muted);font-size:13px;text-align:center}' +
    '.ig-note{display:flex;gap:10px;margin:0 18px 14px;padding:10px 11px;border:1px solid #dbe8fb;border-radius:8px;color:#365675;background:#f7faff;font-size:12px;line-height:1.5}.ig-note svg{flex:none;margin-top:1px}.ig-note-copy{display:grid;gap:5px;min-width:0}.ig-note-copy p{margin:0}' +
    '.ig-note.warn{border-color:#ffd8a8;color:#8a4b0a;background:#fff8ef}.ig-card>.ig-note:first-child{margin-top:14px}.ig-note.ig-note-page{margin:0}' +
    '.ig-events code{display:inline-block;max-width:100%;overflow:hidden;padding:2px 4px;border-radius:4px;background:#eff3f7;color:#3e5774;font-size:11px;text-overflow:ellipsis;white-space:nowrap}.ig-events th,.ig-events td{padding-right:11px;padding-left:11px}.ig-events th:first-child,.ig-events td:first-child{padding-left:18px}.ig-events td:first-child code{display:table;max-width:none;margin-bottom:4px}.ig-events td{vertical-align:top}.ig-events .ig-plain{white-space:nowrap}' +
    '.ig-scroll{overflow-x:auto}' +
    '.ig-field{display:grid;gap:7px;margin-top:14px;color:var(--ink);font-size:12.5px;font-weight:650}.ig-field:first-child{margin-top:0}.ig-field .input,.ig-field textarea{width:100%;font-weight:400}.ig-field .input{height:38px}.ig-field textarea{min-height:110px;padding:9px 11px;border:1px solid var(--hair);border-radius:8px;font:12px/1.5 ui-monospace,Menlo,Consolas,monospace;resize:vertical}' +
    '.ig-req{color:var(--err);font-weight:600}.ig-field .input:disabled{color:#667085;background:#f5f6f8;cursor:not-allowed}.ig-help{margin-top:-2px;color:var(--ink-muted);font-size:12px;font-weight:400;line-height:1.5}' +
    '.ig-invalid,.ig-field .ig-invalid{border-color:var(--err)!important}.ig-err{margin-top:-2px;color:var(--err);font-size:12px;font-weight:400}' +
    '.ig-field-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px;color:var(--ink);font-size:12.5px;font-weight:650}.ig-field-head a{color:var(--brand);font-size:12px;font-weight:600}' +
    '.ig-warn{display:flex;gap:8px;margin-top:8px;padding:9px 11px;border:1px solid #ffd8a8;border-radius:8px;color:#8a4b0a;background:#fff8ef;font-size:12px;line-height:1.5}.ig-warn[hidden]{display:none}' +
    '.ig-code{display:grid;grid-template-columns:34px minmax(0,1fr);margin-top:8px;border:1px solid var(--hair);border-radius:8px;overflow:hidden;background:#fff}.ig-code.ig-invalid{border-color:var(--err)}' +
    '.ig-gutter{padding:9px 6px 9px 0;overflow:hidden;background:#fafbfc;color:#98a2b3;font:12px/1.6 ui-monospace,Menlo,Consolas,monospace;text-align:right;white-space:pre;user-select:none}' +
    '.ig-code textarea{width:100%;min-height:280px;padding:9px 10px;border:0;outline:0;resize:vertical;color:#1f2937;font:12px/1.6 ui-monospace,Menlo,Consolas,monospace;white-space:pre;overflow:auto}' +
    '@media(max-width:700px){.ig-browse{grid-template-columns:minmax(0,1fr)}.ig-cats{flex-direction:row;overflow-x:auto;padding:10px 12px;border-right:0;border-bottom:1px solid var(--hair);scrollbar-width:none}.ig-cats::-webkit-scrollbar{display:none}.ig-cat-btn{flex:none;white-space:nowrap}.ig-cat-group{display:none}.ig-browse-main{padding:14px}.ig-grid{grid-template-columns:minmax(0,1fr)}.ig-card-head-row{flex-direction:column;gap:10px}.ig-head{grid-template-columns:minmax(0,1fr)}.ig-head-act{grid-row:auto;grid-column:1;flex-wrap:wrap;margin-left:44px}.ig-row{grid-template-columns:40px minmax(0,1fr);row-gap:8px}.ig-row .ig-status{grid-column:2;justify-self:start}.ig-row .btn{grid-column:2;justify-self:start}.ig-tool{grid-template-columns:40px minmax(0,1fr)}.ig-tool-actions{grid-column:1/-1;flex-wrap:wrap}.ig-table{min-width:640px}.ig-table th,.ig-table td{padding:10px 12px}}';

  if (window.I18N && window.I18N.extend) {
    window.I18N.extend({
      'Integrations': '集成',
      'Connect the advertising, analytics, and marketing tools that receive BestCheckout events.': '连接接收 BestCheckout 事件的广告、分析和营销工具。',
      'Advertising and analytics': '广告与分析',
      'If no tags are detected, go to': '如果没有检测到标签，请前往',
      'and click Sync now to refresh detection.': '并点击「立即同步」重新检测。',
      'Email marketing': '邮件营销',
      'Send checkout and subscription events to your email platform for flows and segments.': '把结账和订阅事件发送到邮件平台，用于自动化流程和分群。',
      'Custom code': '自定义代码',
      'Send events to tools that are not listed here.': '把事件发送到此处未列出的工具。',
      'Customer events': '客户事件',
      'Not set up': '未设置',
      'Connected integrations': '已接入的集成',
      'All integrations': '全部集成',
      'Events sent': '发送的事件',
      'Browse integrations': '浏览集成',
      'Search integrations': '搜索集成',
      'Advertising': '广告',
      'Tag management': '标签管理',
      'Server-side tracking': '服务端追踪',
      'Creator marketing': '达人营销',
      'Connect the tools and services this store uses with BestCheckout.': '连接这个店铺在 BestCheckout 中使用的工具和服务。',
      'Open an integration to manage its settings.': '点开集成即可管理它的设置。',
      'Ad and analytics tags:': '广告和分析标签：',
      'Browse integrations to connect the tools this store uses.': '浏览集成，连接这个店铺要用的工具。',
      'Tracking events': '追踪事件',
      'Events sent to ad and analytics tags': '发送给广告和分析标签的事件',
      'Marketing & tracking': '营销与追踪',
      'Operations': '运营',
      'BestCheckout sends checkout events to tags detected on your Shopify storefront and to tags you add manually.': 'BestCheckout 会向在 Shopify 店铺前台检测到的标签和你手动添加的标签发送结账事件。',
      'If a tag is not detected, go to': '没检测到时，可以前往',
      'and click Sync now, or add it manually in its integration.': '点击「立即同步」重新检测，也可以在对应集成里手动添加。',
      'BestCheckout automatically sends the checkout events below to every tag it detects or you add manually. You never need to configure events one by one.': 'BestCheckout 会自动向检测到的标签和你手动添加的标签发送下表中的结账事件，无需逐个配置事件。',
      'Browser events: Every listed Meta Pixel, GA4, GTM, and Trybe ID, detected or added manually, receives the matching browser events in the table.': '浏览器事件：列表中的每个 Meta Pixel、GA4、GTM 和 Trybe ID，无论是检测到的还是手动添加的，都会接收下表中对应的浏览器事件。',
      'TikTok Pixel & Events API': 'TikTok Pixel 与 Events API',
      'Snap Pixel & Conversions API': 'Snap Pixel 与 Conversions API',
      'No integrations connected yet': '还没有接入任何集成',
      'Browse integrations to send checkout events to your ad, analytics and marketing tools.': '浏览集成，把结账事件发送到你的广告、分析和营销工具。',
      'No integrations match your search.': '没有匹配的集成。',
      "Can't find your tool?": '没有找到你的工具？',
      'Use Customer events to send checkout events with your own JavaScript.': '可以在客户事件中，用自己的 JavaScript 发送结账事件。',
      'Open customer events': '打开客户事件',
      'Send checkout events to Meta Pixel, and Purchase to Conversions API.': '向 Meta Pixel 发送结账事件，并通过 Conversions API 发送 Purchase。',
      'Send checkout events to TikTok Pixel, and Purchase to Events API.': '向 TikTok Pixel 发送结账事件，并通过 Events API 发送 Purchase。',
      'Send checkout events to the Pinterest Tag, and Purchase to the Conversions API.': '向 Pinterest Tag 发送结账事件，并通过 Conversions API 发送 Purchase。',
      'Send checkout events to Snap Pixel, and Purchase to Conversions API.': '向 Snap Pixel 发送结账事件，并通过 Conversions API 发送 Purchase。',
      'Send checkout events to GA4, and purchase to Measurement Protocol.': '向 GA4 发送结账事件，并通过 Measurement Protocol 发送 purchase。',
      'Push checkout events to the dataLayer. Your container decides where they go.': '把结账事件推送到 dataLayer，由你的容器决定发往哪里。',
      'Send checkout events and orders to Trybe for creator campaigns.': '向 Trybe 发送结账事件和订单，用于达人推广。',
      'Meta Pixel & Conversions API': 'Meta Pixel 与 Conversions API',
      'Google Analytics 4': 'Google Analytics 4',
      'Google Tag Manager': 'Google Tag Manager',
      'Trybe Pixel & Orders API': 'Trybe Pixel 与 Orders API',
      'Send checkout browser events to every listed Pixel. Manually add an Access Token on one Pixel to enable Conversions API as Primary. Tokens are never auto-detected.': '浏览器结账事件会发送到列表中的每个 Pixel。在其中一个 Pixel 上手动填写 Access Token，即可将其设为主凭证并启用 Conversions API。Token 不会被自动检测。',
      'Send checkout browser events to every listed Measurement ID. Manually add an API secret on one Measurement ID to enable Measurement Protocol as Primary. Secrets are never auto-detected.': '浏览器结账事件会发送到列表中的每个 Measurement ID。在其中一个 Measurement ID 上手动填写 API secret，即可将其设为主凭证并启用 Measurement Protocol。Secret 不会被自动检测。',
      'Send checkout browser events to every listed GTM container.': '浏览器结账事件会发送到列表中的每个 GTM Container。',
      'Install Trybe on Shopify first. BestCheckout cannot detect the Pixel or Orders API key from the Shopify install.': '请先在 Shopify 安装 Trybe。BestCheckout 无法从 Shopify 安装中检测 Pixel 或 Orders API key。',
      'Go to': '前往',
      'and add a Pixel manually.': '并手动添加 Pixel。',
      'Pixel name': 'Pixel 名称',
      'Measurement ID': 'Measurement ID',
      'Measurement name': 'Measurement 名称',
      'Measurement Protocol': 'Measurement Protocol',
      'Container name': 'Container 名称',
      'Pixel code': 'Pixel 代码',
      'Orders API': 'Orders API',
      'Add Pixel': '添加 Pixel',
      'Add Measurement ID': '添加 Measurement ID',
      'Add Container': '添加 Container',
      'Add Trybe Pixel': '添加 Trybe Pixel',
      'Edit Pixel': '编辑 Pixel',
      'Edit Measurement ID item': '编辑 Measurement ID',
      'Edit Container': '编辑 Container',
      'Edit Trybe Pixel': '编辑 Trybe Pixel',
      'Keep one primary GTM container to avoid duplicate Meta, GA4, or Ads tags.': '建议只保留一个主 GTM Container，避免 Meta、GA4 或 Ads 标签重复触发。',
      'Please enter a pixel name': '请输入 Pixel 名称',
      'Paste Pixel ID': '粘贴 Pixel ID',
      'Please enter a Pixel ID.': '请输入 Pixel ID。',
      'Please enter a measurement name': '请输入 Measurement 名称',
      'Please enter a Measurement ID.': '请输入 Measurement ID。',
      'Please enter a container name': '请输入 Container 名称',
      'Enter a name': '输入名称',
      'Pixel snippet': 'Pixel 代码片段',
      'Paste the Trybe Pixel JavaScript from the Brand Portal': '粘贴 Brand Portal 中的 Trybe Pixel JavaScript',
      'Paste the Trybe Pixel JavaScript snippet': '请粘贴 Trybe Pixel JavaScript 代码片段',
      'Paste an Access Token to also send completed purchases (Purchase) from the server. Leave blank to keep browser events only.': '填写 Access Token 后，已完成的购买（Purchase）也会从服务端发送。留空则只发送浏览器事件。',
      'Paste access token': '粘贴 access token',
      'Paste an API Secret to also send completed purchases (purchase) from the server. Leave blank to keep browser events only.': '填写 API Secret 后，已完成的购买（purchase）也会从服务端发送。留空则只发送浏览器事件。',
      'Paste API secret': '粘贴 API secret',
      'Paste the private Orders API key manually so BestCheckout can also send completed purchases to Trybe from the server. This key is never auto-detected.': '手动粘贴私密的 Orders API key，BestCheckout 即可从服务端向 Trybe 发送已完成的购买。此 key 不会被自动检测。',
      'Paste the Orders API key from Trybe Brand Portal': '粘贴 Trybe Brand Portal 中的 Orders API key',
      'Detected Pixel IDs come from your Shopify storefront and cannot be edited. You can still rename the row and paste an Access Token.': '检测到的 Pixel ID 来自 Shopify 店铺前台，不能修改。你仍然可以重命名，也可以粘贴 Access Token。',
      'Detected Measurement IDs come from your Shopify storefront and cannot be edited. You can still rename the row and paste an API Secret.': '检测到的 Measurement ID 来自 Shopify 店铺前台，不能修改。你仍然可以重命名，也可以粘贴 API Secret。',
      'Remove Conversions API?': '移除 Conversions API？',
      'This keeps the detected Pixel and only removes the Access Token.': '检测到的 Pixel 会保留，只移除 Access Token。',
      'Remove Measurement Protocol?': '移除 Measurement Protocol？',
      'This keeps the detected Measurement ID and only removes the API Secret.': '检测到的 Measurement ID 会保留，只移除 API Secret。',
      'Pixel added.': 'Pixel 已添加。',
      'Pixel updated.': 'Pixel 已更新。',
      'Pixel deleted.': 'Pixel 已删除。',
      'Access Token saved. This combination is now Primary.': 'Access Token 已保存，此组合现在是主凭证。',
      'Access Token removed.': 'Access Token 已移除。',
      'Measurement ID added.': 'Measurement ID 已添加。',
      'Measurement ID updated.': 'Measurement ID 已更新。',
      'Measurement ID deleted.': 'Measurement ID 已删除。',
      'API secret saved. This combination is now Primary.': 'API secret 已保存，此组合现在是主凭证。',
      'API secret removed.': 'API secret 已移除。',
      'Container added.': 'Container 已添加。',
      'GTM configuration saved.': 'GTM 配置已保存。',
      'Container deleted.': 'Container 已删除。',
      'Trybe Pixel added.': 'Trybe Pixel 已添加。',
      'Trybe Pixel updated.': 'Trybe Pixel 已更新。',
      'Trybe Pixel deleted.': 'Trybe Pixel 已删除。',
      'Unable to save': '无法保存',
      'No Pixel detected on your Shopify storefront. Add one manually.': 'Shopify 店铺前台未检测到 Pixel。请手动添加。',
      'No Measurement ID detected on your Shopify storefront. Add one manually.': 'Shopify 店铺前台未检测到 Measurement ID。请手动添加。',
      'No GTM container detected on your Shopify storefront. Add one manually.': 'Shopify 店铺前台未检测到 GTM Container。请手动添加。',
      'No Trybe Pixel yet. Add the Pixel you created for BestCheckout in Trybe.': '还没有 Trybe Pixel。请添加你在 Trybe 中为 BestCheckout 创建的 Pixel。',
      'Delete this Pixel?': '删除这个 Pixel？',
      'This Pixel will be removed from the list. Checkout events will no longer be sent to this ID.': '此 Pixel 将从列表中移除，结账事件不会再发送到这个 ID。',
      'Delete this Measurement ID?': '删除这个 Measurement ID？',
      'This Measurement ID will be removed from the list. Checkout events will no longer be sent to this ID.': '此 Measurement ID 将从列表中移除，结账事件不会再发送到这个 ID。',
      'Delete this Container?': '删除这个 Container？',
      'This Container will be removed from the list. Checkout events will no longer be sent to this ID.': '此 Container 将从列表中移除，结账事件不会再发送到这个 ID。',
      'Delete this Trybe Pixel?': '删除这个 Trybe Pixel？',
      'This Trybe Pixel will be removed from the list. Checkout events will no longer be sent to this Pixel.': '此 Trybe Pixel 将从列表中移除，结账事件不会再发送到这个 Pixel。',
      'This channel has reached its item limit': '此渠道的条目数已达上限',
      'This ID already exists': '此 ID 已存在',
      'This Pixel already exists': '此 Pixel 已存在',
      'Enter a valid GA4 Measurement ID (G- followed by letters and numbers).': '请输入有效的 GA4 Measurement ID（G- 后接字母和数字）。',
      'Enter a valid Container ID (GTM-XXXXXX)': '请输入有效的 Container ID（GTM-XXXXXX）',
      'Only one Primary credential is supported per channel': '每个渠道只支持一个主凭证',
      'Snippet must include a Pixel code (px_…).': '代码片段必须包含 Pixel 代码（px_…）。',
      'Browser events: Detected Meta Pixel, GA4, GTM, and Trybe tags receive the matching browser events in the table.': '浏览器事件：检测到的 Meta Pixel、GA4、GTM 和 Trybe 标签会收到表格中对应的浏览器事件。',
      'Trybe events: Product Viewed, Add to Cart, and Checkout. Product Viewed and Add to Cart stay on the Shopify storefront. BestCheckout maps purchase to Checkout on the thank-you page; begin_checkout has no Trybe mapping. When an Orders API key is saved, completed orders are also submitted via the Orders API.': 'Trybe 事件：Product Viewed、Add to Cart 和 Checkout。Product Viewed 和 Add to Cart 仍由 Shopify 店铺前台发送。BestCheckout 在感谢页把 purchase 映射为 Checkout；begin_checkout 没有 Trybe 映射。保存 Orders API key 后，已完成订单还会通过 Orders API 提交。',
      'Browser events go to every listed ID. Server Purchase uses only the Primary combination with a saved credential.': '浏览器事件发送到列表中的每个 ID。服务端 Purchase 只使用已保存凭证的主凭证组合。',
      'Server credentials (Access Token, API Secret, Orders API key) are always entered manually. Detection only finds destination IDs.': '服务端凭证（Access Token、API Secret、Orders API key）始终需要手动填写。检测只会找到目标 ID。',
      'BestCheckout event': 'BestCheckout 事件',
      'Checkout started': '开始结账',
      'Contact information': '联系信息',
      'Shipping information': '配送信息',
      'Payment information': '支付信息',
      'Post-purchase offer accepted': '接受购后优惠',
      'Post-purchase offer declined': '拒绝购后优惠',
      'Subscribe to checkout and post-purchase events with JavaScript.': '用 JavaScript 订阅结账和购后事件。',
      'Learn more about pixels': '了解像素',
      'Add custom pixel': '添加自定义像素',
      'Edit custom pixel': '编辑自定义像素',
      'No custom pixels yet.': '还没有自定义像素。',
      'Connect pixel': '连接像素',
      'Pixel name must be 100 characters or fewer.': '像素名称不能超过 100 个字符。',
      'Tracking code must be 64 KB or smaller.': '追踪代码不能超过 64 KB。',
      'Enter tracking code first.': '请先输入追踪代码。',
      'You can add up to 20 custom pixels per store.': '每个店铺最多添加 20 个自定义像素。',
      'Delete code?': '删除代码？',
      'Available events': '可用事件',
      'Use the same syntax for every event:': '所有事件都使用相同的写法：',
      ". Use the BestCheckout ID below, not the provider's event name.": '。请使用下方的 BestCheckout ID，而不是服务商的事件名。',
      'Event name / ID': '事件名称 / ID',
      'When it fires': '触发时机',
      'Commonly used fields': '常用字段',
      'Offer displayed': '展示优惠',
      'Offer accepted': '接受优惠',
      'Offer declined': '拒绝优惠',
      'Purchase completed': '完成购买',
      'The buyer successfully opens checkout. Once per checkout session. The event does not fire if checkout fails to open.': '买家成功打开结账页时触发，每个结账会话一次。结账页打开失败时不会触发。',
      'Contact information is validated and saved. Typing or failing validation does not count. has_email only indicates whether an email address was provided.': '联系信息校验通过并保存时触发。仅输入或校验失败不算。has_email 只表示是否填写了邮箱。',
      'A shipping method is saved successfully. Entering an address alone does not select a shipping method.': '成功保存配送方式时触发。只填写地址不算选择了配送方式。',
      'A payment method is saved successfully. This does not confirm payment. Use purchase for completed sales.': '成功保存支付方式时触发，不代表已付款。完成的销售请用 purchase。',
      'A post-purchase offer is rendered and visible. Preloading is not a view. The quoted amount is not revenue.': '购后优惠渲染并可见时触发。预加载不算展示，报价金额不是收入。',
      'The buyer accepts the offer and the request to add the purchase succeeds. Acceptance does not confirm payment. A failed payment is not a sale.': '买家接受优惠且追加购买请求成功时触发。接受不代表已付款，付款失败不算销售。',
      'The buyer declines and proceeds or completes the offer flow. Closing a page is not a decline. Do not subtract the offer value from revenue.': '买家拒绝并继续或完成优惠流程时触发。关闭页面不算拒绝。不要从收入中扣除优惠金额。',
      'Payment succeeds and an order number is available, including post-purchase sales. Deduplicate each sale by its own event_id. Acceptance is not payment. The amount for an additional purchase excludes the original order total.': '付款成功且已有订单号时触发，包括购后追加销售。每笔销售按各自的 event_id 去重。接受不等于付款。追加购买的金额不含原订单金额。',
      'Offer view fields plus post_purchase_offer_action': '优惠展示字段，加上 post_purchase_offer_action',
      'This is an advanced feature that requires JavaScript knowledge.': '这是高级功能，需要具备 JavaScript 知识。',
      'Tracking code': '跟踪代码',
      'View event reference ↗': '查看事件参考 ↗',
      "This pixel isn't subscribed to any events. It won't track customer activity until you subscribe to an event.": '此像素尚未订阅任何事件。订阅事件前，它不会跟踪客户活动。',
      'Enter a pixel name.': '请输入像素名称。',
      'Enter tracking code.': '请输入跟踪代码。',
      'Aimerce': 'Aimerce',
      'Aimerce sends Purchase from your Shopify orders to Meta, Google, TikTok and other ad platforms.': 'Aimerce 会根据 Shopify 订单，向 Meta、Google、TikTok 等广告平台发送 Purchase。',
      'View on Shopify App Store': '在 Shopify App Store 查看',
      'How BestCheckout works with Aimerce': 'BestCheckout 如何配合 Aimerce',
      "Aimerce keeps each visitor's session on the Shopify cart. BestCheckout carries it to the order, so Aimerce can match the purchase to the ad click.": 'Aimerce 把每位访客的会话记在 Shopify 购物车上。BestCheckout 会把它带到订单上，让 Aimerce 能把购买匹配到广告点击。',
      'Aimerce on your Shopify storefront': 'Shopify 店铺前台已装 Aimerce',
      'Install Aimerce on Shopify, then go to': '请先在 Shopify 安装 Aimerce，再前往',
      'and click Sync now.': '并点击「立即同步」。',
      'Aimerce session on orders': '订单带上 Aimerce 会话',
      'BestCheckout copies the Aimerce session ID (aimPK) from the cart to every order it creates in Shopify. This is always on.': 'BestCheckout 会把购物车里的 Aimerce 会话 ID（aimPK）写入它在 Shopify 创建的每一笔订单。此功能始终开启。',
      'Last seen on order': '最近一次出现在订单',
      'Not seen yet. Place a test order from your Shopify storefront to check.': '还没有出现。请从 Shopify 店铺前台下一笔测试单来检查。',
      'Purchase sent by Aimerce': 'Purchase 由 Aimerce 发送',
      'Purchase sent by BestCheckout': 'Purchase 由 BestCheckout 发送',
      'On. BestCheckout no longer sends Purchase to Meta or GA4.': '已开启。BestCheckout 不再向 Meta 或 GA4 发送 Purchase。',
      'Off. Turn it on below so each order is counted once.': '未开启。请在下方开启，让每笔订单只计算一次。',
      'Aimerce also sends Purchase for every BestCheckout order. Turn this on so BestCheckout stops sending its own Purchase to Meta and GA4. Other checkout events keep going.': 'Aimerce 也会为每笔 BestCheckout 订单发送 Purchase。开启后，BestCheckout 将停止向 Meta 和 GA4 发送自己的 Purchase，其他结账事件照常发送。',
      'If you uninstall Aimerce, turn this off first. Otherwise Meta and GA4 will not receive Purchase from your checkout.': '如果要卸载 Aimerce，请先关闭此开关，否则 Meta 和 GA4 将收不到结账的 Purchase。',
      'Destination': '目标',
      'Event': '事件',
      'Sent by': '发送方',
      'Sent by Aimerce': '由 Aimerce 发送',
      'Sent by BestCheckout': '由 BestCheckout 发送',
      'Unchanged. Your container decides.': '不变，由你的容器配置决定。',
      'Unchanged. Your code decides.': '不变，由你的代码决定。',
      'Google Tag Manager and custom pixels still receive purchase. If they also send Purchase to Meta or GA4, remove those tags so orders are not counted twice.': 'Google Tag Manager 和自定义像素仍会收到 purchase。如果它们也向 Meta 或 GA4 发送 Purchase，请移除这些标签，避免订单被重复计算。',
      'Good to know': '注意事项',
      'Checkout events': '结账事件',
      'BestCheckout still sends Checkout started and Payment information. Aimerce expects a third-party checkout to send these itself.': 'BestCheckout 仍会发送开始结账和支付信息事件。Aimerce 要求第三方结账自己发送这些事件。',
      'Upsells added to the original order': '追加到原订单的 upsell',
      'Aimerce sends Purchase when the order is created, so an upsell added afterward is not included. Aimerce support can delay sending by up to 30 minutes to include it.': 'Aimerce 在订单创建时就发送 Purchase，之后追加的 upsell 金额不会计入。可以联系 Aimerce 支持开启最多延迟 30 分钟发送，把它算进去。',
      'Upsells placed as separate orders': '单独成单的 upsell',
      'Aimerce sends one Purchase for each order. Each order counts toward your Aimerce plan.': 'Aimerce 会为每一笔订单各发送一次 Purchase，每笔订单都占用 Aimerce 套餐的订单额度。',
      'Subscription renewals': '订阅续费',
      'Renewal orders are tagged': '续费订单带有标签',
      '. If renewals appear as Purchase in Meta, ask Aimerce support to exclude this tag.': '。如果续费单在 Meta 中被计为 Purchase，请让 Aimerce 支持排除这个标签。',
      'Visitors without an Aimerce session': '没有 Aimerce 会话的访客',
      'If a shopper blocks Aimerce, the order still reaches Aimerce, but it can only be matched by email, so attribution is weaker.': '如果买家拦截了 Aimerce，订单仍会到达 Aimerce，但只能通过邮箱匹配，归因效果会变差。',
      'Let Aimerce send Purchase?': '改由 Aimerce 发送 Purchase？',
      'Turn on': '开启',
      'Turn off': '关闭',
      'BestCheckout will stop sending Purchase to Meta (Pixel and Conversions API) and purchase to GA4 (gtag and Measurement Protocol). Other checkout events continue. Keep this on only while Aimerce is installed and active.': 'BestCheckout 将停止向 Meta（Pixel 和 Conversions API）发送 Purchase，并停止向 GA4（gtag 和 Measurement Protocol）发送 purchase，其他结账事件照常发送。只在 Aimerce 已安装并正常运行时开启。',
      'Aimerce was not detected on your Shopify storefront. BestCheckout will stop sending Purchase to Meta (Pixel and Conversions API) and purchase to GA4 (gtag and Measurement Protocol). Other checkout events continue. Keep this on only while Aimerce is installed and active.': '未在 Shopify 店铺前台检测到 Aimerce。BestCheckout 将停止向 Meta（Pixel 和 Conversions API）发送 Purchase，并停止向 GA4（gtag 和 Measurement Protocol）发送 purchase，其他结账事件照常发送。只在 Aimerce 已安装并正常运行时开启。',
      'Send Purchase from BestCheckout again?': '恢复由 BestCheckout 发送 Purchase？',
      'BestCheckout will send Purchase to Meta and GA4 again. If Aimerce is still installed, each order will be counted twice.': 'BestCheckout 将重新向 Meta 和 GA4 发送 Purchase。如果 Aimerce 仍在使用，每笔订单会被计算两次。',
      'Purchase is now sent by Aimerce': 'Purchase 已改由 Aimerce 发送',
      'Purchase is now sent by BestCheckout': 'Purchase 已恢复由 BestCheckout 发送',
      'Purchase sent by Aimerce is on, so BestCheckout does not send Purchase to Meta. Other checkout events still go to every listed Pixel.': '已开启"Purchase 由 Aimerce 发送"，BestCheckout 不会向 Meta 发送 Purchase。其他结账事件仍会发送到列表中的每个 Pixel。',
      'Purchase sent by Aimerce is on, so BestCheckout does not send purchase to GA4. Other checkout events still go to every listed Measurement ID.': '已开启"Purchase 由 Aimerce 发送"，BestCheckout 不会向 GA4 发送 purchase。其他结账事件仍会发送到列表中的每个 Measurement ID。',
      'Manage Aimerce': '管理 Aimerce',
      'Aimerce receives checkout events from BestCheckout and sends them, with Purchase from your Shopify orders, to Meta, Google, TikTok and other ad platforms.': 'Aimerce 接收 BestCheckout 的结账事件，并连同根据 Shopify 订单发送的 Purchase，一起发给 Meta、Google、TikTok 等广告平台。',
      'Aimerce receives checkout events from BestCheckout and sends them, with Purchase from your Shopify orders, to your ad platforms.': 'Aimerce 接收 BestCheckout 的结账事件，并连同根据 Shopify 订单发送的 Purchase，一起发给你的广告平台。',
      'Checkout events sent to Aimerce': '结账事件发送给 Aimerce',
      'On. BestCheckout runs the Aimerce checkout pixel on every checkout page.': '已开启。BestCheckout 会在每个结账页运行 Aimerce 结账像素。',
      "Off. Turn it on below. You don't need to add any code.": '未开启。请在下方开启，无需添加任何代码。',
      "BestCheckout runs the Aimerce checkout pixel on every checkout page and fills in your Shopify store. Aimerce then forwards each checkout step to your ad platforms. You don't need to add any code.": 'BestCheckout 会在每个结账页运行 Aimerce 结账像素，并自动填好你的 Shopify 店铺。Aimerce 再把每个结账步骤转发给你的广告平台。你无需添加任何代码。',
      'Send checkout events to Aimerce': '向 Aimerce 发送结账事件',
      'A custom pixel also loads Aimerce:': '有一个自定义像素也加载了 Aimerce：',
      '. Delete it, or Aimerce receives each checkout event twice.': '。请删除它，否则 Aimerce 会重复收到每个结账事件。',
      'Open customer events': '打开客户事件',
      'Open Meta': '打开 Meta',
      'From your Shopify order': '根据 Shopify 订单发送',
      'Aimerce matches events to your account by your Shopify store': 'Aimerce 通过你的 Shopify 店铺把事件匹配到你的账户：',
      'View code': '查看代码',
      'Aimerce checkout pixel': 'Aimerce 结账像素',
      "BestCheckout runs this code on every checkout page while checkout events are on. It works like a custom pixel, but you don't need to add or edit it.": '开启结账事件后，BestCheckout 会在每个结账页运行这段代码。它和自定义像素的作用一样，但你无需添加或修改。',
      'Stop sending checkout events to Aimerce?': '停止向 Aimerce 发送结账事件？',
      'Aimerce will no longer receive checkout steps from BestCheckout, so your ad platforms lose them through Aimerce. Purchase from your Shopify orders is not affected.': 'Aimerce 将不再收到 BestCheckout 的结账步骤，你的广告平台也就无法再通过 Aimerce 收到这些事件。根据 Shopify 订单发送的 Purchase 不受影响。',
      'Checkout events are no longer sent to Aimerce': '已停止向 Aimerce 发送结账事件',
      'Checkout events are now sent to Aimerce': '结账事件已开始发送给 Aimerce',
      'Send checkout events to Aimerce?': '向 Aimerce 发送结账事件？',
      'Aimerce was not detected on your Shopify storefront. Aimerce only uses these events while it is installed on Shopify.': 'Shopify 店铺前台未检测到 Aimerce。只有在 Shopify 上安装了 Aimerce，它才会使用这些事件。',
      'Checkout pixel updates': '结账像素更新',
      "The checkout pixel loads its script from Aimerce, so Aimerce keeps it up to date. You don't need to change anything in BestCheckout.": '结账像素从 Aimerce 加载脚本，由 Aimerce 负责更新。你无需在 BestCheckout 中做任何修改。',
      'Aimerce skips orders tagged': 'Aimerce 会跳过带有以下标签的订单：',
      ', so renewals are not sent as Purchase. The first subscription order is still sent.': '，因此续费单不会作为 Purchase 发送。订阅首单仍会照常发送。',
      'Checkout events on': '结账事件已开启',
      'Checkout events off': '结账事件未开启',
      'From Shopify order': '根据 Shopify 订单',
      'Checkout pixel': '结账像素',
      'Pixels from integrations': '来自集成的像素',
      "Added by an integration. Manage them on the integration's page.": '由集成添加，请在对应集成页面管理。',
      'Custom pixels': '自定义像素',
      'Sent by your custom pixel': '由你的自定义像素发送',
      'Sent by your own custom pixel. Switch to the built-in checkout pixel below so you no longer maintain the code.': '由你自己的自定义像素发送。请在下方改用内置结账像素，以后就不用自己维护代码。',
      'Turn this on, then delete that custom pixel so Aimerce receives each checkout event once.': '请开启此功能，再删除该自定义像素，让 Aimerce 每个结账事件只收到一次。',
      '. Turn this on, then delete that custom pixel so Aimerce receives each checkout event once.': '。请开启此功能，再删除该自定义像素，让 Aimerce 每个结账事件只收到一次。',
      "Shopify permissions are missing, so BestCheckout can't create orders in Shopify. Aimerce receives no orders and sends no Purchase.": '缺少 Shopify 权限，BestCheckout 无法在 Shopify 创建订单。Aimerce 收不到订单，也就不会发送 Purchase。',
      'Purchase sent by Aimerce is on, so Meta and GA4 receive no Purchase from your checkout.': '「Purchase 由 Aimerce 发送」已开启，因此 Meta 和 GA4 目前收不到结账的 Purchase。',
      'Open Shopify connection': '打开 Shopify 连接',
      'Not seen yet. Fix the Shopify connection first.': '还没有出现。请先修复 Shopify 连接。',
      'Shopify connection needs attention': 'Shopify 连接需要处理',
      'Checkout events from your custom pixel': '结账事件由自定义像素发送',
      'Custom pixel': '自定义像素',
      'Use checkout, post-purchase and subscription events in your Klaviyo flows.': '在 Klaviyo 的 Flow 中使用结账、付款后加购和订阅事件。',
      'Meta receives checkout events from both BestCheckout and Aimerce. If Aimerce sends to the same Pixel, they are counted twice. Keep one sender: remove the Pixel from Meta in BestCheckout, or stop sending checkout events to Aimerce. To remove a detected Pixel, take its tag off your Shopify storefront and sync again.': 'Meta 会同时收到 BestCheckout 和 Aimerce 发送的结账事件。如果 Aimerce 发往同一个 Pixel，事件会被计算两次。请只保留一个发送方：在 BestCheckout 的 Meta 集成中移除该 Pixel，或停止向 Aimerce 发送结账事件。要移除检测到的 Pixel，请先从 Shopify 店铺前台去掉它的标签，再重新同步。',
      'BestCheckout now has a built-in Aimerce checkout pixel. Turn it on, then delete this custom pixel:': 'BestCheckout 现在内置了 Aimerce 结账像素。请开启它，再删除这个自定义像素：',
      'Open Aimerce': '打开 Aimerce',
      'Browser events': '浏览器事件',
      'go to every ID listed under Meta, GA4, GTM and Trybe, detected or added manually.': '会发送到 Meta、GA4、GTM 和 Trybe 中列出的每个 ID，无论是检测到的还是手动添加的。',
      'Server purchase': '服务端购买事件',
      'goes only to the Primary ID, the one with a saved Access Token, API Secret or Orders API key.': '只发送给主凭证 ID，也就是已保存 Access Token、API Secret 或 Orders API key 的那一个。',
      'receives purchase as Checkout on the thank-you page. Product Viewed and Add to Cart are sent from your Shopify storefront.': '在感谢页以 Checkout 事件接收 purchase。Product Viewed 和 Add to Cart 由 Shopify 店铺前台发送。',
      'sends Purchase from your Shopify orders, so BestCheckout does not send Purchase to Meta or GA4.': '根据 Shopify 订单发送 Purchase，因此 BestCheckout 不会向 Meta 或 GA4 发送 Purchase。',
      'also sends Purchase from your Shopify orders. Turn on Purchase sent by Aimerce so Meta and GA4 do not count orders twice.': '也会根据 Shopify 订单发送 Purchase。请开启「Purchase 由 Aimerce 发送」，避免 Meta 和 GA4 重复计算订单。',
      'The Aimerce checkout pixel is on, and this custom pixel also loads Aimerce:': 'Aimerce 结账像素已开启，而这个自定义像素也加载了 Aimerce：',
    });
  }

  if (window.I18N && window.I18N.addRules) {
    const igUnits = { Pixel: 'Pixel', Pixels: 'Pixel', 'Measurement ID': 'Measurement ID', 'Measurement IDs': 'Measurement ID', container: '容器', containers: '容器' };
    window.I18N.addRules([
      { re: /^(\d+) (Pixels?|Measurement IDs?|containers?)$/, zh: function (m) { const u = igUnits[m[2]]; return m[1] + ' 个' + (/^[A-Za-z]/.test(u) ? ' ' : '') + u; } },
      { re: /^(\d+) enabled$/, zh: function (m) { return m[1] + ' 个已启用'; } },
      { re: /^(\d+) disabled$/, zh: function (m) { return m[1] + ' 个已停用'; } },
      { re: /^(Conversions API|Measurement Protocol|Orders API) (on|off)$/, zh: function (m) { return m[1] + (m[2] === 'on' ? ' 已开启' : ' 未开启'); } },
    ]);
  }
  function igState() {
    const a = D.advertisingAnalytics || (D.advertisingAnalytics = {});
    a.items = a.items || {};
    ['meta', 'ga4', 'gtm', 'trybe'].forEach((ch) => { a.items[ch] = a.items[ch] || []; });
    a.customPixels = a.customPixels || [];
    a.events = a.events || [];
    return a;
  }
  const igNextId = (list) => list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
  const igMask = (value) => {
    const v = String(value || '');
    if (!v) return '';
    return v.length > 8 ? v.slice(0, 4) + '····' + v.slice(-4) : '····';
  };
  const igGo = (path) => { location.hash = '#/settings/' + path; };
  // Detail pages go back to the overview tab the merchant came from.
  let igLastTab = '';
  const igBackPath = () => 'integrations' + (igLastTab === 'all' ? '/all' : '');
  // Sub-page header: same back button + page title pattern as the other
  // settings sub-pages (Checkout domain, Sender identity, ...).
  const igHead = (title, subHtml, rightHtml, iconKey) =>
    '<div class="ig-head"><div class="flex items-center gap-3" style="min-width:0">' +
      '<button type="button" class="back-btn" data-ig-go="' + igBackPath() + '" title="Back">' + I.chevL + '</button>' +
      (iconKey ? igIcon(iconKey) : '') +
      '<div class="page-title" style="min-width:0;font-size:20px">' + esc(title) + '</div></div>' +
      // The description gets its own row, starting at the logo, so long copy never squeezes the title or the buttons.
      (subHtml ? '<div class="ig-head-sub muted">' + subHtml + '</div>' : '') +
      (rightHtml ? '<div class="ig-head-act">' + rightHtml + '</div>' : '') +
    '</div>';
  // A few short words already carry another page's meaning in the global zh
  // dictionary (e.g. Disabled = store disabled), so these labels pick their
  // own wording and skip the dictionary.
  const IG_ZH_LABEL = { Disabled: '已停用', Active: '生效中', 'Coming soon': '即将上线' };
  const igLabel = (en) => '<span class="i18n-skip">' + esc(window.I18N && window.I18N.lang === 'zh' && IG_ZH_LABEL[en] ? IG_ZH_LABEL[en] : en) + '</span>';
  const igStatus = (label, tone) => '<span class="ig-status ' + (tone || '') + '"><i></i>' + (IG_ZH_LABEL[label] ? igLabel(label) : esc(label)) + '</span>';
  const igIcon = (kind) => '<span class="ig-ico ' + kind + '" aria-hidden="true">' + IG_ICON[kind]() + '</span>';
  function igWire() {
    if (!root) return;
    root.querySelectorAll('[data-ig-go]').forEach((el) => {
      el.onclick = (e) => { e.preventDefault(); igGo(el.getAttribute('data-ig-go')); };
    });
  }
  function igFieldError(input, msg) {
    if (!input) return;
    const box = input.closest('.ig-code') || input;
    box.classList.add('ig-invalid');
    const anchor = box;
    let err = anchor.parentNode.querySelector('[data-ig-err-for="' + (input.getAttribute('data-ig-key') || '') + '"]');
    if (!err) {
      err = document.createElement('div');
      err.className = 'ig-err';
      err.setAttribute('data-ig-err-for', input.getAttribute('data-ig-key') || '');
      anchor.insertAdjacentElement('afterend', err);
    }
    err.textContent = msg;
    if (window.I18N && window.I18N.apply) window.I18N.apply(err);
    const clear = () => {
      box.classList.remove('ig-invalid');
      err.remove();
      input.removeEventListener('input', clear);
    };
    input.addEventListener('input', clear);
  }

  function renderIntegrations() {
    if (IG_TAGS[igSub]) return renderIgTag(igSub);
    if (igSub === 'klaviyo') return renderKlaviyo();
    if (igSub === 'custom-pixels') return renderIgPixels();
    if (igSub === 'aimerce') return renderIgAimerce();
    return renderIgOverview(igSub === 'all' || igSub === 'events' ? igSub : '');
  }

  // Integration catalog. One entry per tool: adding a traffic channel means
  // adding one entry here (plus its detail page). Category order drives the
  // All integrations filter; `soon` entries show as Coming soon.
  // Categories are grouped by purpose. The filter shows group headings once a
  // second group has categories, e.g. an Operations category for chargeback,
  // fraud or ERP tools: add { k, label, group: 'operations' } below.
  const IG_CAT_GROUPS = [
    { k: 'marketing', label: 'Marketing & tracking' },
    { k: 'operations', label: 'Operations' },
  ];
  const IG_CATS = [
    { k: 'ads', label: 'Advertising', group: 'marketing' },
    { k: 'analytics', label: 'Analytics', group: 'marketing' },
    { k: 'tags', label: 'Tag management', group: 'marketing' },
    { k: 'server', label: 'Server-side tracking', group: 'marketing' },
    { k: 'creators', label: 'Creator marketing', group: 'marketing' },
    { k: 'email', label: 'Email marketing', group: 'marketing' },
    { k: 'code', label: 'Custom code', group: 'marketing' },
  ];
  const IG_CATALOG = [
    { key: 'meta', name: 'Meta Pixel & Conversions API', cat: 'ads', desc: 'Send checkout events to Meta Pixel, and Purchase to Conversions API.' },
    { key: 'tiktok', name: 'TikTok Pixel & Events API', cat: 'ads', soon: true, desc: 'Send checkout events to TikTok Pixel, and Purchase to Events API.' },
    { key: 'pinterest', name: 'Pinterest Tag', cat: 'ads', soon: true, desc: 'Send checkout events to the Pinterest Tag, and Purchase to the Conversions API.' },
    { key: 'snapchat', name: 'Snap Pixel & Conversions API', cat: 'ads', soon: true, desc: 'Send checkout events to Snap Pixel, and Purchase to Conversions API.' },
    { key: 'ga4', name: 'Google Analytics 4', cat: 'analytics', desc: 'Send checkout events to GA4, and purchase to Measurement Protocol.' },
    { key: 'gtm', name: 'Google Tag Manager', cat: 'tags', desc: 'Push checkout events to the dataLayer. Your container decides where they go.' },
    { key: 'aimerce', name: 'Aimerce', cat: 'server', desc: 'Aimerce receives checkout events from BestCheckout and sends them, with Purchase from your Shopify orders, to your ad platforms.' },
    { key: 'trybe', name: 'Trybe Pixel & Orders API', cat: 'creators', desc: 'Send checkout events and orders to Trybe for creator campaigns.' },
    { key: 'klaviyo', name: 'Klaviyo', cat: 'email', desc: 'BestCheckout sends checkout and subscription contract events to Klaviyo.' },
    { key: 'custom-pixels', icon: 'pixels', name: 'Customer events', cat: 'code', desc: 'Subscribe to checkout and post-purchase events with JavaScript.' },
  ];
  // Events sent table: one column per channel that has an event mapping.
  const IG_EVENT_COLS = [
    { field: 'meta', label: 'Meta', aimerce: true },
    { field: 'ga4', label: 'GA4', code: true, aimerce: true },
    { field: 'gtm', label: 'GTM', code: true },
    { field: 'trybe', label: 'Trybe' },
  ];
  const igBrowse = { cat: 'all', q: '' };
  const igCatLabel = (k) => (IG_CATS.find((c) => c.k === k) || {}).label || '';

  // Status, summary and action of one catalog entry, from its live settings.
  function igInfo(item) {
    const a = igState();
    const span = (t) => '<span>' + esc(t) + '</span>';
    if (item.soon) return { inUse: false, status: igStatus('Coming soon'), meta: [], action: '' };
    const cfg = IG_TAGS[item.key];
    if (cfg) {
      const rows = a.items[item.key] || [];
      const primary = rows.find((r) => r.credential);
      const detected = !cfg.noDetect && rows.some((r) => r.source === 'detected');
      const meta = [];
      if (rows.length) {
        meta.push(span(rows.length + ' ' + (rows.length === 1 ? cfg.unit : cfg.units)));
        if (cfg.credLabel) meta.push(span(cfg.credLabel + (primary ? ' on' : ' off')));
        if (detected) meta.push(span('Detected on your Shopify storefront'));
      }
      return { inUse: rows.length > 0, detected, status: rows.length ? igStatus('Active', 'active') : igStatus('Not set up'), meta, action: rows.length ? 'Manage' : 'Set up' };
    }
    if (item.key === 'aimerce') {
      const aim = aimerceState();
      const via = aimerceVia();
      const aimMeta = [span(via === 'builtin' ? 'Checkout events on' : via === 'custom' ? 'Checkout events from your custom pixel' : 'Checkout events off'), span(aim.purchaseByAimerce ? 'Purchase sent by Aimerce' : 'Purchase sent by BestCheckout')];
      if (!shopifyWritebackOk()) aimMeta.push('<span class="ig-row-warn">' + esc('Shopify connection needs attention') + '</span>');
      if (via || aim.purchaseByAimerce) return { inUse: true, detected: aim.detected, status: igStatus('Active', 'active'), meta: aimMeta, action: 'Manage' };
      // Detected only: shown on the All integrations tile, not listed under Connected.
      if (aim.detected) return { inUse: false, status: igStatus('Detected', 'detected'), meta: [], action: 'Set up' };
      return { inUse: false, status: igStatus('Not set up'), meta: [], action: 'Set up' };
    }
    if (item.key === 'klaviyo') {
      const k = klaviyoState();
      return k.connected
        ? { inUse: true, status: igStatus('Connected', 'active'), meta: ['<span><span>Connected to</span> <span class="i18n-skip">' + esc(k.accountName) + '</span></span>'], action: 'Manage' }
        : { inUse: false, status: igStatus('Not connected'), meta: [], action: 'Connect' };
    }
    if (item.key === 'custom-pixels') {
      const pixels = a.customPixels;
      const enabled = pixels.filter((px) => px.enabled).length;
      return {
        inUse: pixels.length > 0,
        status: enabled ? igStatus('Active', 'active') : igStatus(pixels.length ? 'Disabled' : 'Not set up'),
        meta: [enabled ? span(enabled + ' enabled') : '', pixels.length - enabled ? span((pixels.length - enabled) + ' disabled') : ''].filter(Boolean),
        action: pixels.length ? 'Manage' : 'Set up',
      };
    }
    return { inUse: false, status: igStatus('Not set up'), meta: [], action: 'Set up' };
  }

  function igRow(item, info) {
    return '<div class="ig-row" role="button" tabindex="0" data-ig-go="integrations/' + item.key + '">' + igIcon(item.icon || item.key) +
      '<div class="ig-row-copy"><div class="ig-row-title"><strong>' + esc(item.name) + '</strong><span class="ig-cat">' + esc(igCatLabel(item.cat)) + '</span></div>' +
        (info.meta.length ? '<div class="ig-row-meta">' + info.meta.join('<em>·</em>') + '</div>' : '') + '</div>' +
      info.status + '<span class="btn btn-default">' + esc(info.action) + '</span></div>';
  }

  function igConnectedTab() {
    const all = IG_CATALOG.map((item) => ({ item, info: igInfo(item) }));
    const used = all.filter((x) => x.info.inUse);
    const list = used.length
      ? used.map((x) => igRow(x.item, x.info)).join('')
      : '<div class="ig-empty-state"><strong>No integrations connected yet</strong><small>Browse integrations to connect the tools this store uses.</small><button type="button" class="btn btn-primary" data-ig-go="integrations/all">Browse integrations</button></div>';
    return '<section class="ig-card"><div class="ig-card-head ig-card-head-row"><div><strong>Connected integrations</strong>' +
        (used.length ? '<small>Open an integration to manage its settings.</small>' : '') + '</div>' +
        (used.length ? '<button type="button" class="btn btn-default" data-ig-go="integrations/all">Browse integrations</button>' : '') +
      '</div>' +
      // Tag detection only applies to ad and analytics tags, so the note says so.
      '<div class="ig-note">' + I.info + '<div class="ig-note-copy"><p><strong>Ad and analytics tags:</strong> <span>BestCheckout sends checkout events to tags detected on your Shopify storefront and to tags you add manually.</span> <span>If a tag is not detected, go to</span> <button type="button" class="ig-link" data-ig-go="base">Shopify connection</button> <span>and click Sync now, or add it manually in its integration.</span></p></div></div>' +
      list + '</section>';
  }

  function igMatches(item, q) {
    if (!q) return true;
    const t = (str) => (window.I18N && window.I18N.t ? window.I18N.t(str) : str);
    const cat = igCatLabel(item.cat);
    return [item.name, item.desc, cat, t(item.desc), t(cat)].join(' ').toLowerCase().indexOf(q.toLowerCase()) !== -1;
  }
  function igTile(item) {
    const info = igInfo(item);
    const attrs = item.soon ? ' aria-disabled="true"' : ' role="button" tabindex="0" data-ig-go="integrations/' + item.key + '"';
    return '<div class="ig-tile' + (item.soon ? ' soon' : '') + '"' + attrs + '>' +
      '<div class="ig-tile-head">' + igIcon(item.icon || item.key) + '<div class="ig-tile-name"><strong>' + esc(item.name) + '</strong><span class="ig-cat">' + esc(igCatLabel(item.cat)) + '</span></div></div>' +
      '<p>' + esc(item.desc) + '</p>' +
      // Detected stays next to Active, so merchants see which tags came from their storefront.
      '<div class="ig-tile-foot"><span class="ig-tile-status">' + info.status + (info.detected ? igStatus('Detected', 'detected') : '') + '</span>' + (info.action ? '<span class="btn btn-default">' + esc(info.action) + '</span>' : '') + '</div></div>';
  }
  function igResults() {
    const q = igBrowse.q.trim();
    // Available tools first (catalog order = category order), Coming soon last.
    const pool = IG_CATALOG.filter((item) => (igBrowse.cat === 'all' || item.cat === igBrowse.cat) && igMatches(item, q))
      .sort((x, y) => (x.soon ? 1 : 0) - (y.soon ? 1 : 0));
    const grid = (list) => '<div class="ig-grid">' + list.map(igTile).join('') + '</div>';
    const body = pool.length ? grid(pool) : '<div class="ig-no-result">No integrations match your search.</div>';
    return body +
      '<div class="ig-missing">' + I.info + '<span><span>Can\'t find your tool?</span> <span>Use Customer events to send checkout events with your own JavaScript.</span></span>' +
      '<button type="button" class="ig-link" data-ig-go="integrations/custom-pixels">Open customer events</button></div>';
  }
  function igBrowseTab() {
    const counts = {};
    IG_CATALOG.forEach((item) => { counts[item.cat] = (counts[item.cat] || 0) + 1; });
    const catBtn = (k, label, n) => '<button type="button" class="ig-cat-btn' + (igBrowse.cat === k ? ' active' : '') + '" data-ig-cat="' + k + '"><span>' + esc(label) + '</span><em>' + n + '</em></button>';
    const groups = IG_CAT_GROUPS.map((g) => ({ g, cats: IG_CATS.filter((c) => c.group === g.k && counts[c.k]) })).filter((x) => x.cats.length);
    const showGroups = groups.length > 1;
    return '<section class="ig-card ig-browse"><nav class="ig-cats" aria-label="Categories">' + catBtn('all', 'All', IG_CATALOG.length) +
        groups.map((x) => (showGroups ? '<div class="ig-cat-group">' + esc(x.g.label) + '</div>' : '') + x.cats.map((c) => catBtn(c.k, c.label, counts[c.k])).join('')).join('') +
      '</nav><div class="ig-browse-main">' +
        '<label class="ig-search">' + svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 16) +
          '<input class="filter-input" type="search" data-ig-q placeholder="Search integrations" aria-label="Search integrations" value="' + esc(igBrowse.q) + '"></label>' +
        '<div class="ig-browse-results" data-ig-results>' + igResults() + '</div>' +
      '</div></section>';
  }

  function igEventsTab() {
    const a = igState();
    const aim = aimerceState();
    const via = aimerceVia();
    const aimInUse = via || aim.purchaseByAimerce;
    const cols = IG_EVENT_COLS.concat(aimInUse ? [{ field: 'aimerceCol', label: 'Aimerce' }] : []);
    const cell = (ev, col) => {
      if (col.field === 'aimerceCol') {
        if (ev.id === 'purchase') return '<td><span class="ig-plain">From Shopify order</span></td>';
        if (via && AIMERCE_PIXEL_EVENTS.some((p) => p[0] === ev.id)) return '<td><span class="ig-plain">' + esc(via === 'custom' ? 'Custom pixel' : 'Checkout pixel') + '</span></td>';
        return '<td class="i18n-skip">—</td>';
      }
      if (col.aimerce && aim.purchaseByAimerce && ev.id === 'purchase') return '<td><span class="ig-plain">Sent by Aimerce</span></td>';
      const v = ev[col.field];
      if (!v) return '<td class="i18n-skip">—</td>';
      return col.code ? '<td><code>' + esc(v) + '</code></td>' : '<td class="i18n-skip">' + esc(v) + '</td>';
    };
    const rows = a.events.map((ev) =>
      '<tr><td><code>' + esc(ev.id) + '</code><span>' + esc(ev.label) + '</span></td>' + cols.map((col) => cell(ev, col)).join('') + '</tr>'
    ).join('');
    return '<section class="ig-card"><div class="ig-card-head"><strong>Events sent to ad and analytics tags</strong><small>BestCheckout automatically sends the checkout events below to every tag it detects or you add manually. You never need to configure events one by one.</small></div>' +
      '<div class="ig-note">' + I.info + '<div class="ig-note-copy">' +
        '<p><strong>Browser events</strong> <span>go to every ID listed under Meta, GA4, GTM and Trybe, detected or added manually.</span></p>' +
        '<p><strong>Server purchase</strong> <span>goes only to the Primary ID, the one with a saved Access Token, API Secret or Orders API key.</span></p>' +
        '<p><strong>Trybe</strong> <span>receives purchase as Checkout on the thank-you page. Product Viewed and Add to Cart are sent from your Shopify storefront.</span></p>' +
        (aimInUse ? '<p><strong>Aimerce</strong> <span>' + esc(aim.purchaseByAimerce ? 'sends Purchase from your Shopify orders, so BestCheckout does not send Purchase to Meta or GA4.' : 'also sends Purchase from your Shopify orders. Turn on Purchase sent by Aimerce so Meta and GA4 do not count orders twice.') + '</span> <button type="button" class="ig-link" data-ig-go="integrations/aimerce">Manage Aimerce</button></p>' : '') +
      '</div></div>' +
      (aimerceMetaOverlap() ? igAimerceOverlapNote('events') : '') +
      '<div class="ig-scroll"><table class="ig-table ig-events"><thead><tr><th>BestCheckout event</th>' + cols.map((col) => '<th>' + esc(col.label) + '</th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '</section>';
  }

  function igWireCards() {
    root.querySelectorAll('[data-ig-go][role="button"], .ig-tabs [data-ig-go]').forEach((el) => {
      el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); igGo(el.getAttribute('data-ig-go')); } };
    });
  }

  function renderIgOverview(tab) {
    igLastTab = tab;
    const usedCount = IG_CATALOG.filter((item) => igInfo(item).inUse).length;
    const tabs = [['', 'Connected', usedCount], ['all', 'All integrations', IG_CATALOG.length], ['events', 'Tracking events', null]];
    const tabBar = '<div class="tabs ig-tabs" role="tablist">' + tabs.map((t) =>
      '<div class="tab' + (t[0] === tab ? ' active' : '') + '" role="tab" tabindex="0" aria-selected="' + (t[0] === tab) + '" data-ig-go="integrations' + (t[0] ? '/' + t[0] : '') + '">' +
        esc(t[1]) + (t[2] != null ? '<span class="count-badge">' + t[2] + '</span>' : '') + '</div>'
    ).join('') + '</div>';
    const body = tab === 'all' ? igBrowseTab() : tab === 'events' ? igEventsTab() : igConnectedTab();
    paint(
      '<style>' + IG_STYLES + '</style><div class="ig-page">' +
        pageHead('Integrations', 'Connect the tools and services this store uses with BestCheckout.') +
        tabBar + body +
      '</div>'
    );
    igWire();
    igWireCards();
    if (tab !== 'all') return;
    const results = root.querySelector('[data-ig-results]');
    const refresh = () => {
      results.innerHTML = igResults();
      if (window.I18N && window.I18N.apply) window.I18N.apply(results);
      igWire();
      igWireCards();
    };
    root.querySelectorAll('[data-ig-cat]').forEach((btn) => {
      btn.onclick = () => {
        igBrowse.cat = btn.getAttribute('data-ig-cat');
        root.querySelectorAll('[data-ig-cat]').forEach((b) => b.classList.toggle('active', b === btn));
        refresh();
      };
    });
    const input = root.querySelector('[data-ig-q]');
    input.oninput = () => { igBrowse.q = input.value; refresh(); };
  }

  function renderIgTag(ch) {
    const cfg = IG_TAGS[ch];
    const a = igState();
    const rows = a.items[ch];
    const detected = rows.some((r) => r.source === 'detected');
    // One manual Trybe Pixel per store: the button is disabled once it exists.
    const trybeFull = ch === 'trybe' && rows.filter((r) => r.source !== 'detected').length >= IG_TRYBE_MANUAL_LIMIT;
    const detectPill = cfg.noDetect ? '' : (detected ? igStatus('Detected', 'detected') : igStatus('Not detected'));
    const desc = ch === 'trybe'
      ? '<span>Install Trybe on Shopify first. BestCheckout cannot detect the Pixel or Orders API key from the Shopify install.</span> <span>Go to</span> <a href="https://jointrybe.com/brand/integrations" target="_blank" rel="noopener">Trybe</a> <span>and add a Pixel manually.</span> <a href="help/#guide=trybe-pixel" target="_blank" rel="noopener">Learn more</a>'
      : '<span>' + esc(cfg.desc) + '</span> <a href="help/#guide=ad-tags" target="_blank" rel="noopener">Learn more</a>';
    const head = ['<th>' + esc(cfg.idLabel) + '</th>', '<th>Source</th>', '<th>' + esc(cfg.nameLabel) + '</th>']
      .concat(cfg.credLabel ? ['<th>' + esc(cfg.credLabel) + '</th>'] : [])
      .concat(['<th class="ig-act">Action</th>']).join('');
    const trash = svg('<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/>', 15);
    const pencil = svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>', 15);
    // The row with a credential (Primary) comes first.
    const sorted = rows.slice().sort((x, y) => (y.credential ? 1 : 0) - (x.credential ? 1 : 0));
    const body = sorted.map((r) => {
      const cred = cfg.credLabel
        ? '<td>' + (r.credential ? '<span class="ig-mono i18n-skip">' + esc(igMask(r.credential)) + '</span>' : '—') + '</td>'
        : '';
      // A detected row stays in the list. Its trash icon only removes the credential, so it shows once one is saved.
      const label = r.source === 'detected' ? 'Remove' : 'Delete';
      const del = r.source === 'detected' && !r.credential ? ''
        : '<button type="button" class="ig-icon-btn" data-ig-del="' + r.id + '" title="' + label + '" aria-label="' + label + '">' + trash + '</button>';
      return '<tr><td class="ig-mono i18n-skip">' + esc(r.targetId) + '</td><td>' + esc(r.source === 'detected' ? 'Shopify store' : 'Manual setup') + '</td><td class="i18n-skip">' + esc(r.name || '—') + '</td>' + cred +
        '<td class="ig-act"><button type="button" class="ig-icon-btn" data-ig-edit="' + r.id + '" aria-label="Edit">' + pencil + '</button>' + del + '</td></tr>';
    }).join('');
    paint(
      '<style>' + IG_STYLES + '</style><div class="ig-page">' +
        igHead(cfg.title, desc, detectPill + '<button type="button" class="btn btn-default" data-ig-add' + (trybeFull ? ' disabled' : '') + '>' + esc(cfg.addLabel) + '</button>', ch) +
        '<section class="ig-card">' +
        ((ch === 'meta' || ch === 'ga4') && igAimerceOn() ? igAimerceNote(ch) : '') +
        (ch === 'meta' && aimerceMetaOverlap() ? igAimerceOverlapNote('meta') : '') +
        (rows.length
          ? '<div class="ig-scroll"><table class="ig-table"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>'
          : '<div class="ig-empty">' + esc(cfg.empty) + '</div>') +
        '</section>' +
      '</div>'
    );
    igWire();
    root.querySelector('[data-ig-add]').onclick = () => openIgItem(ch, null);
    root.querySelectorAll('[data-ig-edit]').forEach((el) => {
      el.onclick = () => openIgItem(ch, rows.find((r) => String(r.id) === el.getAttribute('data-ig-edit')));
    });
    root.querySelectorAll('[data-ig-del]').forEach((el) => {
      el.onclick = () => deleteIgItem(ch, rows.find((r) => String(r.id) === el.getAttribute('data-ig-del')));
    });
  }

  // Manual rows are deleted. Detected rows keep the ID and only lose the credential.
  function deleteIgItem(ch, row) {
    if (!row) return;
    const cfg = IG_TAGS[ch];
    const detectedRow = row.source === 'detected';
    confirm({
      title: detectedRow ? cfg.removeTitle : cfg.deleteTitle, okText: detectedRow ? 'Remove' : 'Delete', danger: true,
      content: detectedRow ? cfg.removeBody : cfg.deleteBody,
      onOk: () => {
        const a = igState();
        if (detectedRow) row.credential = '';
        else a.items[ch] = a.items[ch].filter((r) => r.id !== row.id);
        toast(detectedRow ? cfg.toast.removed : cfg.toast.deleted);
        renderIgTag(ch);
      },
    });
  }

  // Errors returned when saving open on top of the form, so the input is kept.
  function igSaveError(message) {
    const dialog = modal({
      title: 'Unable to save', width: 460, okText: 'Close', hideCancel: true,
      body: '<p style="margin:0">' + esc(message) + '</p>',
      onOk: (m, close) => close(),
    });
    if (window.I18N && window.I18N.apply) window.I18N.apply(dialog.m);
  }

  function openIgItem(ch, row) {
    const cfg = IG_TAGS[ch];
    const a = igState();
    const editing = Boolean(row);
    const detectedRow = editing && row.source === 'detected';
    const field = (label, inner, opts) =>
      '<label class="ig-field"><span>' + esc(label) + (opts && opts.required ? ' <b class="ig-req">*</b>' : '') + '</span>' + inner + '</label>' +
      (opts && opts.help ? '<div class="ig-help">' + esc(opts.help) + '</div>' : '');
    const input = (key, value, placeholder, opts) =>
      '<input class="input" type="text" autocomplete="off" spellcheck="false" data-ig-key="' + key + '"' +
      ((opts && opts.disabled) ? ' disabled' : '') + ' placeholder="' + esc(placeholder) + '" value="' + esc(value || '') + '" />';
    const note = cfg.note || (detectedRow ? cfg.detectedNote : '');
    let body = note ? '<p class="ig-help" style="margin:0 0 14px">' + esc(note) + '</p>' : '';
    body += field(cfg.nameLabel, input('name', editing ? row.name : '', cfg.namePh));
    if (cfg.snippet) {
      body += field('Pixel snippet', '<textarea data-ig-key="snippet" spellcheck="false" placeholder="' + esc(cfg.snippetPh) + '">' + esc(editing ? (row.snippet || '') : '') + '</textarea>', { required: true });
    } else {
      body += field(cfg.idLabel, input('target', editing ? row.targetId : '', cfg.idPh, { disabled: detectedRow }), { required: true });
    }
    if (cfg.credLabel) {
      body += '<div class="ig-field-head" style="margin-top:16px"><span>' + esc(cfg.credLabel) + '</span></div>' +
        '<div class="ig-help" style="margin-top:6px">' + esc(cfg.credHelp) + '</div>' +
        '<div style="margin-top:8px">' + input('credential', editing ? row.credential : '', cfg.credPh) + '</div>';
    }
    const removeLabel = !editing ? '' : !detectedRow ? 'Delete' : (row.credential ? 'Remove' : '');
    const dialog = modal({
      title: editing ? cfg.editTitle : cfg.addTitle,
      width: 520,
      body,
      okText: 'Save',
      extraLeft: removeLabel ? '<button type="button" class="btn" data-disc style="color:var(--err);border:1px solid var(--err);background:#fff">' + removeLabel + '</button>' : '',
      onExtra: (m, close) => { close(); deleteIgItem(ch, row); },
      onOk: (m, close) => {
        const val = (key) => { const el = m.querySelector('[data-ig-key="' + key + '"]'); return el ? el.value.trim() : ''; };
        const el = (key) => m.querySelector('[data-ig-key="' + key + '"]');
        const name = val('name');
        const credential = cfg.credLabel ? val('credential') : '';
        let targetId = detectedRow ? row.targetId : val('target');
        let snippet = '';
        if (cfg.snippet) {
          snippet = val('snippet');
          if (!snippet) { igFieldError(el('snippet'), cfg.snippetErr); return; }
          const match = snippet.match(IG_TRYBE_PIXEL);
          if (!match) { igFieldError(el('snippet'), 'Snippet must include a Pixel code (px_…).'); return; }
          targetId = match[1];
        } else if (!targetId) {
          igFieldError(el('target'), cfg.idErr);
          return;
        }
        const list = a.items[ch];
        if (list.some((r) => r.targetId === targetId && (!editing || r.id !== row.id))) {
          igFieldError(el(cfg.snippet ? 'snippet' : 'target'), cfg.snippet ? 'This Pixel already exists' : 'This ID already exists');
          return;
        }
        if (cfg.idFormat && !detectedRow && !cfg.idFormat.test(targetId)) { igFieldError(el('target'), cfg.idFormatErr); return; }
        if (!editing && list.length >= IG_LIMITS[ch]) { igSaveError('This channel has reached its item limit'); return; }
        if (credential && list.some((r) => r.credential && (!editing || r.id !== row.id))) {
          igSaveError('Only one Primary credential is supported per channel');
          return;
        }
        if (editing) {
          row.name = name;
          row.targetId = targetId;
          if (cfg.snippet) row.snippet = snippet;
          if (cfg.credLabel) row.credential = credential;
        } else {
          list.push({ id: igNextId(list), targetId, name, source: 'manual', credential, snippet });
        }
        close();
        toast(credential && cfg.toast.primary ? cfg.toast.primary : (editing ? cfg.toast.updated : cfg.toast.added));
        renderIgTag(ch);
      },
    });
    if (window.I18N && window.I18N.apply) window.I18N.apply(dialog.m);
    const first = dialog.m.querySelector(detectedRow ? '[data-ig-key="name"]' : (cfg.snippet ? '[data-ig-key="name"]' : '[data-ig-key="target"]'));
    if (first && !editing) first.focus();
  }

  // ---- Aimerce ----
  // Aimerce sends Purchase from Shopify orders. BestCheckout's part:
  // - copy the cart's aimPK, and no other cart attribute, onto every written-back order,
  //   which is always on for every store;
  // - per store, run Aimerce's checkout pixel on the checkout pages, so Aimerce
  //   receives the checkout steps. It is the same code a merchant would paste as
  //   a custom pixel, written by BestCheckout with the store's myshopify domain;
  // - per store, stop its own Purchase to Meta and GA4 so the same order is not
  //   counted twice.
  function aimerceState() {
    const s = D.aimerce || (D.aimerce = {});
    s.detected = Boolean(s.detected);
    s.purchaseByAimerce = Boolean(s.purchaseByAimerce);
    s.checkoutPixel = Boolean(s.checkoutPixel);
    return s;
  }
  const igAimerceOn = () => aimerceState().purchaseByAimerce;
  const AIMERCE_PIXEL_SRC = 'https://cdn.aimerce.ai/bestcheckout-pixel.js';
  // Checkout steps the Aimerce checkout pixel sends. Purchase comes from the Shopify order.
  const AIMERCE_PIXEL_EVENTS = [
    ['begin_checkout', 'Checkout started'],
    ['checkout_contact_info', 'Contact information'],
    ['add_shipping_info', 'Shipping information'],
    ['add_payment_info', 'Payment information'],
  ];
  const aimerceShopDomain = () => String(currentShopifyStore().url || 'lavender-labs.myshopify.com');
  function aimercePixelCode() {
    return '(function () {\n' +
      '  var q = window._aimBc = window._aimBc || { domain: "' + aimerceShopDomain() + '", events: [] };\n' +
      '  analytics.subscribe("all_standard_events", function (e) {\n' +
      '    return q.push ? q.push(e) : void q.events.push(e);\n' +
      '  });\n' +
      '  var s = document.createElement("script");\n' +
      '  s.async = true;\n' +
      '  s.src = "' + AIMERCE_PIXEL_SRC + '";\n' +
      '  document.head.appendChild(s);\n' +
      '})();';
  }
  // A custom pixel the merchant pasted with Aimerce's code, before the built-in one existed.
  // Only an enabled one counts: a disabled pixel sends nothing.
  const aimerceCustomPixel = () => igState().customPixels.find((px) => px.enabled && /cdn\.aimerce\.ai|_aimBc/.test(px.code || ''));
  // Who sends the checkout steps to Aimerce now: the built-in pixel, the merchant's own code, or nobody.
  const aimerceVia = () => (aimerceState().checkoutPixel ? 'builtin' : aimerceCustomPixel() ? 'custom' : '');
  // Meta gets the checkout steps from BestCheckout and from Aimerce at the same time.
  const aimerceMetaOverlap = () => Boolean(aimerceVia()) && (igState().items.meta || []).length > 0;
  // Orders cannot be written to Shopify while required permissions are missing.
  // Aimerce then receives no orders, so it sends no Purchase.
  const shopifyWritebackOk = () => shopifyGrantedScopeIds(currentShopifyStore()).length === SHOPIFY_REQUIRED_SCOPES.length;
  const igAimerceOverlapNote = (page) =>
    '<div class="ig-note warn"><span aria-hidden="true">' + I.info + '</span><div class="ig-note-copy"><p><span>Meta receives checkout events from both BestCheckout and Aimerce. If Aimerce sends to the same Pixel, they are counted twice. Keep one sender: remove the Pixel from Meta in BestCheckout, or stop sending checkout events to Aimerce. To remove a detected Pixel, take its tag off your Shopify storefront and sync again.</span> ' +
      (page === 'aimerce' ? '<button type="button" class="ig-link" data-ig-go="integrations/meta">Open Meta</button>' : '<button type="button" class="ig-link" data-ig-go="integrations/aimerce">Manage Aimerce</button>') +
    '</p></div></div>';
  const igAimerceNote = (destination) =>
    '<div class="ig-note"><span aria-hidden="true">' + I.info + '</span><div class="ig-note-copy"><p><span>' +
      esc(destination === 'ga4' ? 'Purchase sent by Aimerce is on, so BestCheckout does not send purchase to GA4. Other checkout events still go to every listed Measurement ID.' : 'Purchase sent by Aimerce is on, so BestCheckout does not send Purchase to Meta. Other checkout events still go to every listed Pixel.') +
    '</span> <button type="button" class="ig-link" data-ig-go="integrations/aimerce">Manage Aimerce</button></p></div></div>';

  function renderIgAimerce() {
    const s = aimerceState();
    const on = s.purchaseByAimerce;
    const pixelOn = s.checkoutPixel;
    const pastedPixel = aimerceCustomPixel();
    const via = aimerceVia();
    const writebackOk = shopifyWritebackOk();
    const detectPill = s.detected ? igStatus('Detected', 'detected') : igStatus('Not detected');
    const check = (ok) => '<span class="ig-step-dot' + (ok ? ' ok' : '') + '" aria-hidden="true">' + (ok ? svg('<path d="m5 12 5 5 9-10"/>', 13) : '') + '</span>';
    const sessionLine = s.lastSession
      ? '<span>Last seen on order</span> <span class="i18n-skip">' + esc(s.lastSession.order) + '</span><span> · </span><span class="i18n-skip">' + esc(klaviyoWhen(s.lastSession.at)) + '</span>'
      : writebackOk
        ? '<span>Not seen yet. Place a test order from your Shopify storefront to check.</span>'
        : '<span>Not seen yet. Fix the Shopify connection first.</span>';
    const sentBy = (aimerce) => aimerce ? igStatus('Sent by Aimerce', 'active') : igStatus('Sent by BestCheckout');
    const destRows = [
      ['Meta Pixel & Conversions API', 'Purchase', sentBy(on)],
      ['Google Analytics 4', 'purchase', sentBy(on)],
      ['Google Tag Manager', 'purchase', '<span class="ig-plain">Unchanged. Your container decides.</span>'],
      ['Customer events', 'purchase', '<span class="ig-plain">Unchanged. Your code decides.</span>'],
    ].map((r) => '<tr><td>' + esc(r[0]) + '</td><td class="i18n-skip"><code>' + esc(r[1]) + '</code></td><td>' + r[2] + '</td></tr>').join('');
    const pixelRows = AIMERCE_PIXEL_EVENTS.map((ev) =>
      '<tr><td><code class="i18n-skip">' + esc(ev[0]) + '</code><span class="ig-cell-sub">' + esc(ev[1]) + '</span></td><td>' + (via === 'builtin' ? igStatus('Sent', 'active') : via === 'custom' ? '<span class="ig-plain">Sent by your custom pixel</span>' : '<span class="ig-plain">Not sent</span>') + '</td></tr>'
    ).join('') +
      '<tr><td><code class="i18n-skip">purchase</code><span class="ig-cell-sub">Completed purchase</span></td><td><span class="ig-plain">From your Shopify order</span></td></tr>';
    paint(
      '<style>' + IG_STYLES + '</style><div class="ig-page">' +
        igHead('Aimerce', '<span>Aimerce receives checkout events from BestCheckout and sends them, with Purchase from your Shopify orders, to Meta, Google, TikTok and other ad platforms.</span> <a href="https://apps.shopify.com/aimerce" target="_blank" rel="noopener">View on Shopify App Store</a> <span aria-hidden="true">·</span> <a href="help/#guide=aimerce" target="_blank" rel="noopener">Learn more</a>', detectPill, 'aimerce') +
        (writebackOk ? '' :
          '<div class="ig-note warn ig-note-page"><span aria-hidden="true">' + I.info + '</span><div class="ig-note-copy"><p><span>Shopify permissions are missing, so BestCheckout can\'t create orders in Shopify. Aimerce receives no orders and sends no Purchase.</span> ' +
            (on ? '<span>Purchase sent by Aimerce is on, so Meta and GA4 receive no Purchase from your checkout.</span> ' : '') +
            '<button type="button" class="ig-link" data-ig-go="base">Open Shopify connection</button></p></div></div>') +
        '<section class="ig-card"><div class="ig-card-head"><strong>How BestCheckout works with Aimerce</strong><small>Aimerce keeps each visitor\'s session on the Shopify cart. BestCheckout carries it to the order, so Aimerce can match the purchase to the ad click.</small></div>' +
          '<div class="ig-step">' + check(s.detected) + '<div class="ig-step-copy"><strong>Aimerce on your Shopify storefront</strong>' +
            (s.detected
              ? '<small>Detected on your Shopify storefront</small>'
              : '<small><span>Install Aimerce on Shopify, then go to</span> <button type="button" class="ig-link" data-ig-go="base">Shopify connection</button> <span>and click Sync now.</span></small>') +
          '</div></div>' +
          '<div class="ig-step">' + check(Boolean(via)) + '<div class="ig-step-copy"><strong>Checkout events sent to Aimerce</strong>' +
            '<small>' + esc(via === 'builtin' ? 'On. BestCheckout runs the Aimerce checkout pixel on every checkout page.' : via === 'custom' ? 'Sent by your own custom pixel. Switch to the built-in checkout pixel below so you no longer maintain the code.' : 'Off. Turn it on below. You don\'t need to add any code.') + '</small>' +
          '</div></div>' +
          '<div class="ig-step">' + check(Boolean(s.lastSession)) + '<div class="ig-step-copy"><strong>Aimerce session on orders</strong>' +
            '<small>BestCheckout copies the Aimerce session ID (aimPK) from the cart to every order it creates in Shopify. This is always on.</small>' +
            '<small class="ig-step-meta">' + sessionLine + '</small>' +
          '</div></div>' +
          '<div class="ig-step">' + check(on) + '<div class="ig-step-copy"><strong>Purchase sent by Aimerce</strong>' +
            '<small>' + esc(on ? 'On. BestCheckout no longer sends Purchase to Meta or GA4.' : 'Off. Turn it on below so each order is counted once.') + '</small>' +
          '</div></div>' +
        '</section>' +
        '<section class="ig-card"><div class="ig-toggle-head"><div><strong>Checkout events</strong><small>BestCheckout runs the Aimerce checkout pixel on every checkout page and fills in your Shopify store. Aimerce then forwards each checkout step to your ad platforms. You don\'t need to add any code.</small></div>' +
            '<button type="button" class="ig-switch" data-aim-pixel role="switch" aria-checked="' + (pixelOn ? 'true' : 'false') + '" aria-label="Send checkout events to Aimerce"><span class="set-switch' + (pixelOn ? ' on' : '') + '"><span class="set-knob"></span></span></button></div>' +
          (pastedPixel
            ? '<div class="ig-note warn"><span aria-hidden="true">' + I.info + '</span><div class="ig-note-copy"><p><span>A custom pixel also loads Aimerce:</span> <strong class="i18n-skip">' + esc(pastedPixel.name) + '</strong><span>. ' + esc(pixelOn ? 'Delete it, or Aimerce receives each checkout event twice.' : 'Turn this on, then delete that custom pixel so Aimerce receives each checkout event once.') + '</span> <button type="button" class="ig-link" data-ig-go="integrations/custom-pixels">Open customer events</button></p></div></div>'
            : '') +
          (aimerceMetaOverlap() ? igAimerceOverlapNote('aimerce') : '') +
          '<div class="ig-scroll"><table class="ig-table"><thead><tr><th>BestCheckout event</th><th>Aimerce</th></tr></thead><tbody>' + pixelRows + '</tbody></table></div>' +
          '<div class="ig-foot-note"><span>Aimerce matches events to your account by your Shopify store</span> <code class="i18n-skip">' + esc(aimerceShopDomain()) + '</code><span>.</span> <button type="button" class="ig-link" data-aim-code>View code</button></div>' +
        '</section>' +
        '<section class="ig-card"><div class="ig-toggle-head"><div><strong>Purchase sent by Aimerce</strong><small>Aimerce also sends Purchase for every BestCheckout order. Turn this on so BestCheckout stops sending its own Purchase to Meta and GA4. Other checkout events keep going.</small></div>' +
            '<button type="button" class="ig-switch" data-aim-toggle role="switch" aria-checked="' + (on ? 'true' : 'false') + '" aria-label="Purchase sent by Aimerce"><span class="set-switch' + (on ? ' on' : '') + '"><span class="set-knob"></span></span></button></div>' +
          (on ? '<div class="ig-note warn"><span aria-hidden="true">' + I.info + '</span><div class="ig-note-copy"><p>If you uninstall Aimerce, turn this off first. Otherwise Meta and GA4 will not receive Purchase from your checkout.</p></div></div>' : '') +
          '<div class="ig-scroll"><table class="ig-table"><thead><tr><th>Destination</th><th>Event</th><th>Sent by</th></tr></thead><tbody>' + destRows + '</tbody></table></div>' +
          '<div class="ig-foot-note">Google Tag Manager and custom pixels still receive purchase. If they also send Purchase to Meta or GA4, remove those tags so orders are not counted twice.</div>' +
        '</section>' +
        '<section class="ig-card"><div class="ig-card-head"><strong>Good to know</strong></div>' +
          '<ul class="ig-list">' +
            '<li><strong>Checkout pixel updates</strong><span>The checkout pixel loads its script from Aimerce, so Aimerce keeps it up to date. You don\'t need to change anything in BestCheckout.</span></li>' +
            '<li><strong>Upsells added to the original order</strong><span>Aimerce sends Purchase when the order is created, so an upsell added afterward is not included. Aimerce support can delay sending by up to 30 minutes to include it.</span></li>' +
            '<li><strong>Upsells placed as separate orders</strong><span>Aimerce sends one Purchase for each order. Each order counts toward your Aimerce plan.</span></li>' +
            '<li><strong>Subscription renewals</strong><div><span>Aimerce skips orders tagged</span> <code class="i18n-skip">bestcheckout-subscription-renewal</code><span>, so renewals are not sent as Purchase. The first subscription order is still sent.</span></div></li>' +
            '<li><strong>Visitors without an Aimerce session</strong><span>If a shopper blocks Aimerce, the order still reaches Aimerce, but it can only be matched by email, so attribution is weaker.</span></li>' +
          '</ul>' +
        '</section>' +
      '</div>'
    );
    igWire();
    root.querySelector('[data-aim-code]').onclick = () => {
      modal({
        title: 'Aimerce checkout pixel',
        width: 640,
        okText: 'Done',
        hideCancel: true,
        body: '<p class="ig-help" style="margin:0">BestCheckout runs this code on every checkout page while checkout events are on. It works like a custom pixel, but you don\'t need to add or edit it.</p>' +
          '<pre class="ig-snippet i18n-skip">' + esc(aimercePixelCode()) + '</pre>',
        onOk: (m, close) => close(),
      });
    };
    root.querySelector('[data-aim-pixel]').onclick = () => {
      if (pixelOn) {
        confirm({
          title: 'Stop sending checkout events to Aimerce?',
          okText: 'Turn off',
          content: 'Aimerce will no longer receive checkout steps from BestCheckout, so your ad platforms lose them through Aimerce. Purchase from your Shopify orders is not affected.',
          onOk: () => { s.checkoutPixel = false; toast('Checkout events are no longer sent to Aimerce'); renderIgAimerce(); },
        });
        return;
      }
      const turnOn = () => { s.checkoutPixel = true; toast('Checkout events are now sent to Aimerce'); renderIgAimerce(); };
      if (s.detected) { turnOn(); return; }
      confirm({
        title: 'Send checkout events to Aimerce?',
        okText: 'Turn on',
        content: 'Aimerce was not detected on your Shopify storefront. Aimerce only uses these events while it is installed on Shopify.',
        onOk: turnOn,
      });
    };
    root.querySelector('[data-aim-toggle]').onclick = () => {
      if (!on) {
        confirm({
          title: 'Let Aimerce send Purchase?',
          okText: 'Turn on',
          content: (s.detected ? '' : 'Aimerce was not detected on your Shopify storefront. ') +
            'BestCheckout will stop sending Purchase to Meta (Pixel and Conversions API) and purchase to GA4 (gtag and Measurement Protocol). Other checkout events continue. Keep this on only while Aimerce is installed and active.',
          onOk: () => { s.purchaseByAimerce = true; toast('Purchase is now sent by Aimerce'); renderIgAimerce(); },
        });
      } else {
        confirm({
          title: 'Send Purchase from BestCheckout again?',
          okText: 'Turn off',
          content: 'BestCheckout will send Purchase to Meta and GA4 again. If Aimerce is still installed, each order will be counted twice.',
          onOk: () => { s.purchaseByAimerce = false; toast('Purchase is now sent by BestCheckout'); renderIgAimerce(); },
        });
      }
    };
  }

  function renderIgPixels() {
    const a = igState();
    const list = a.customPixels;
    const trash = svg('<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/>', 15);
    const pencil = svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>', 15);
    const rows = list.map((p) =>
      '<tr><td class="i18n-skip">' + esc(p.name) + '</td><td><button type="button" class="ig-switch" data-igp-toggle="' + p.id + '" role="switch" aria-checked="' + (p.enabled ? 'true' : 'false') + '" aria-label="' + esc(p.name) + '"><span class="set-switch' + (p.enabled ? ' on' : '') + '"><span class="set-knob"></span></span></button></td>' +
      '<td class="ig-act"><button type="button" class="ig-icon-btn" data-igp-edit="' + p.id + '" aria-label="Edit">' + pencil + '</button>' +
        '<button type="button" class="ig-icon-btn" data-igp-del="' + p.id + '" aria-label="Delete">' + trash + '</button></td></tr>'
    ).join('');
    paint(
      '<style>' + IG_STYLES + '</style><div class="ig-page">' +
        igHead('Customer events', '<span>Subscribe to checkout and post-purchase events with JavaScript.</span> <a href="help/#guide=custom-pixels" target="_blank" rel="noopener noreferrer">Learn more about pixels</a>', '<button type="button" class="btn btn-default" data-igp-add>Add custom pixel</button>', 'pixels') +
        (aimerceState().checkoutPixel
          ? '<section class="ig-card"><div class="ig-card-head"><strong>Pixels from integrations</strong><small>Added by an integration. Manage them on the integration\'s page.</small></div>' +
            '<div class="ig-scroll"><table class="ig-table"><thead><tr><th>Name</th><th>Status</th><th class="ig-act">Action</th></tr></thead><tbody>' +
              '<tr><td>Aimerce checkout pixel</td><td><span class="pill pill-green"><span class="dot"></span>Enabled</span></td><td class="ig-act"><button type="button" class="btn btn-default" data-ig-go="integrations/aimerce">Manage</button></td></tr>' +
            '</tbody></table></div></section>'
          : '') +
        '<section class="ig-card">' +
        (list.length || aimerceState().checkoutPixel ? '<div class="ig-card-head"><strong>Custom pixels</strong></div>' : '') +
        (aimerceState().checkoutPixel && aimerceCustomPixel()
          ? '<div class="ig-note warn">' + I.info + '<div class="ig-note-copy"><p><span>The Aimerce checkout pixel is on, and this custom pixel also loads Aimerce:</span> <strong class="i18n-skip">' + esc(aimerceCustomPixel().name) + '</strong><span>. Delete it, or Aimerce receives each checkout event twice.</span></p></div></div>'
          : aimerceVia() === 'custom'
            ? '<div class="ig-note">' + I.info + '<div class="ig-note-copy"><p><span>BestCheckout now has a built-in Aimerce checkout pixel. Turn it on, then delete this custom pixel:</span> <strong class="i18n-skip">' + esc(aimerceCustomPixel().name) + '</strong><span>.</span> <button type="button" class="ig-link" data-ig-go="integrations/aimerce">Open Aimerce</button></p></div></div>'
            : '') +
        (list.length
          ? '<div class="ig-scroll"><table class="ig-table"><thead><tr><th>Name</th><th>Status</th><th class="ig-act">Action</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
          : '<div class="ig-empty">No custom pixels yet.</div>') +
        '</section>' +
      '</div>'
    );
    igWire();
    const byId = (attr, el) => list.find((p) => String(p.id) === el.getAttribute(attr));
    root.querySelector('[data-igp-add]').onclick = () => openIgPixel(null);
    root.querySelectorAll('[data-igp-edit]').forEach((el) => { el.onclick = () => openIgPixel(byId('data-igp-edit', el)); });
    root.querySelectorAll('[data-igp-toggle]').forEach((el) => {
      el.onclick = () => {
        const p = byId('data-igp-toggle', el);
        if (!p) return;
        if (!p.enabled) {
          // Turning a pixel on checks its code first. Turning it off never does.
          const problem = igCodeError(p.code);
          if (problem) { toast(problem, 'error'); return; }
        }
        p.enabled = !p.enabled;
        renderIgPixels();
        const again = root.querySelector('[data-igp-toggle="' + p.id + '"]');
        if (again) again.focus({ preventScroll: true });
      };
    });
    root.querySelectorAll('[data-igp-del]').forEach((el) => {
      el.onclick = () => {
        const p = byId('data-igp-del', el);
        if (!p) return;
        confirm({
          title: 'Delete code?', okText: 'Delete', danger: true,
          content: p.name,
          onOk: () => {
            a.customPixels = a.customPixels.filter((item) => item.id !== p.id);
            renderIgPixels();
          },
        });
      };
    });
  }

  function igHasSubscription(code) {
    return String(code || '').split('\n').some((line) => /^\s*analytics\.subscribe\s*\(/.test(line));
  }

  const IG_PIXEL_LIMIT = 20;
  // Parses the code without running it. Returns the first problem, or ''.
  function igCodeError(code) {
    if (!String(code || '').trim()) return 'Enter tracking code first.';
    try { new Function(code); } catch (e) { return e.message; }
    return '';
  }

  function openIgPixel(px) {
    const a = igState();
    const editing = Boolean(px);
    const connected = editing ? px.enabled : true;
    const code = editing ? px.code : IG_PIXEL_TEMPLATE;
    const body =
      '<label class="ig-field"><span>Name <b class="ig-req">*</b></span><input class="input" type="text" autocomplete="off" data-ig-key="pname" value="' + esc(editing ? px.name : '') + '" /></label>' +
      '<div class="ig-help" style="margin-top:6px">This is an advanced feature that requires JavaScript knowledge.</div>' +
      '<div class="ig-field-head"><span>Tracking code <b class="ig-req">*</b></span><a href="help/#guide=event-reference" target="_blank" rel="noopener noreferrer">View event reference ↗</a></div>' +
      '<div class="ig-warn" data-igp-warn' + (igHasSubscription(code) ? ' hidden' : '') + '>' + svg('<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>', 15) + '<span>This pixel isn\'t subscribed to any events. It won\'t track customer activity until you subscribe to an event.</span></div>' +
      '<div class="ig-code"><div class="ig-gutter" data-igp-gutter></div><textarea data-ig-key="pcode" spellcheck="false" wrap="off">' + esc(code) + '</textarea></div>';
    const dialog = modal({
      title: editing ? 'Edit custom pixel' : 'Add custom pixel',
      width: 640,
      body,
      okText: 'Save',
      extraLeft: '<label class="ig-check"><input type="checkbox" data-igp-connect' + (connected ? ' checked' : '') + ' /><span>Connect pixel</span></label>',
      onOk: (m, close) => {
        const nameEl = m.querySelector('[data-ig-key="pname"]');
        const codeEl = m.querySelector('[data-ig-key="pcode"]');
        const name = nameEl.value.trim();
        const value = codeEl.value;
        let invalid = false;
        const enabled = Boolean(m.querySelector('[data-igp-connect]').checked);
        if (!name) { igFieldError(nameEl, 'Enter a pixel name.'); invalid = true; }
        else if (name.length > 100) { igFieldError(nameEl, 'Pixel name must be 100 characters or fewer.'); invalid = true; }
        if (!value.trim()) { igFieldError(codeEl, 'Enter tracking code.'); invalid = true; }
        else if (new Blob([value]).size > 64 * 1024) { igFieldError(codeEl, 'Tracking code must be 64 KB or smaller.'); invalid = true; }
        else if (enabled && igCodeError(value)) { igFieldError(codeEl, igCodeError(value)); invalid = true; }
        if (invalid) return;
        if (!editing && a.customPixels.length >= IG_PIXEL_LIMIT) {
          toast('You can add up to 20 custom pixels per store.', 'error');
          return;
        }
        if (editing) {
          px.name = name;
          px.code = value;
          px.enabled = enabled;
        } else {
          a.customPixels.push({ id: igNextId(a.customPixels), name, code: value, enabled });
        }
        close();
        renderIgPixels();
      },
    });
    const m = dialog.m;
    if (window.I18N && window.I18N.apply) window.I18N.apply(m);
    const codeEl = m.querySelector('[data-ig-key="pcode"]');
    const gutter = m.querySelector('[data-igp-gutter]');
    const warn = m.querySelector('[data-igp-warn]');
    const sync = () => {
      const lines = codeEl.value.split('\n').length;
      let nums = '';
      for (let i = 1; i <= lines; i++) nums += i + (i < lines ? '\n' : '');
      gutter.textContent = nums;
      gutter.scrollTop = codeEl.scrollTop;
      warn.hidden = igHasSubscription(codeEl.value);
    };
    codeEl.addEventListener('input', sync);
    codeEl.addEventListener('scroll', () => { gutter.scrollTop = codeEl.scrollTop; });
    codeEl.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = codeEl.selectionStart;
        codeEl.setRangeText('  ', s, codeEl.selectionEnd, 'end');
        sync();
      }
    });
    sync();
    if (!editing) m.querySelector('[data-ig-key="pname"]').focus();
  }

  // ===================== AI AND MCP =====================
  // Merchants connect an AI host (Claude, ChatGPT, Cursor) to BestCheckout over
  // the Model Context Protocol. Capabilities are split across separate server
  // URLs so the public help server and tenant data never share an audience.
  const MCP_SERVERS = [
    {
      id: 'guide', name: 'Guide', url: 'https://mcp.bestcheckout.com/guide',
      auth: 'none', desc: 'Official help articles so the AI answers setup questions without inventing steps.',
    },
    {
      id: 'insights', name: 'Insights', url: 'https://mcp.bestcheckout.com/insights',
      auth: 'oauth', desc: 'Read-only shop context, connection health, purchase flows, checkout metrics and orders.',
    },
    {
      id: 'operate', name: 'Operate', url: 'https://mcp.bestcheckout.com/operate',
      auth: 'oauth', desc: 'Edit drafts and offers, then publish or pause after you confirm the change.',
    },
    {
      id: 'page-design', name: 'Page Design', url: 'https://mcp.bestcheckout.com/page-design',
      auth: 'token', desc: 'Generate checkout and Thank you page drafts, then import them for review.', soon: true,
    },
  ];
  let mcpConnections = [
    {
      id: 'c1', host: 'Claude.ai', by: 'hello@lavenderlabs.co', role: 'Owner', added: 'Aug 28, 2026',
      scopes: ['shops:read', 'funnels:read', 'pages:read', 'analytics:read', 'funnels:write'],
      shops: 'all', lastUsed: '2 hours ago',
    },
    {
      id: 'c2', host: 'ChatGPT', by: 'hello@lavenderlabs.co', role: 'Owner', added: 'Aug 30, 2026',
      scopes: ['shops:read', 'funnels:read', 'analytics:read'],
      shops: ['Lavender Labs'], lastUsed: 'Yesterday',
    },
  ];
  let mcpTokens = [
    { id: 't1', server: 'Insights', shop: 'Lavender Labs', purpose: 'Cursor local development', created: 'Aug 29, 2026', lastUsed: '5 hours ago' },
    { id: 't2', server: 'Operate', shop: 'Lavender Labs', purpose: 'Grok CLI release script', created: 'Sep 1, 2026', lastUsed: 'Never used' },
  ];
  const mcpShops = () => (window.STORES || []);
  const mcpRole = () => ((window.SITE && window.SITE.role) || '');
  const mcpShopScope = (shops) => (shops === 'all'
    ? 'All ' + mcpShops().length + ' shops'
    : shops.join(', '));

  const MCP_STYLES = `
  .mcp-stack { display: flex; flex-direction: column; gap: 16px; }
  .mcp-card { border: 1px solid var(--hair); border-radius: 12px; background: #fff; padding: 20px; }
  .mcp-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 14px; }
  .mcp-card-head strong { display: block; font-size: 14px; font-weight: 650; color: var(--ink); line-height: 1.35; }
  .mcp-card-head small { display: block; margin-top: 3px; font-size: 12.5px; line-height: 1.5; color: var(--ink-muted); }
  .mcp-srv-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .mcp-srv { position: relative; display: flex; flex-direction: column; border: 1px solid var(--hair); border-radius: 10px; padding: 14px; background: #fff; }
  .mcp-srv-soon { overflow: hidden; }
  .mcp-srv-soon-mask { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,.68); border-radius: 10px; z-index: 2; }
  .mcp-srv-soon-mask span { display: inline-flex; align-items: center; padding: 7px 12px; border-radius: 999px; background: #111827; color: #fff; font-size: 12px; font-weight: 700; letter-spacing: .03em; }
  .mcp-srv-top { display: flex; align-items: center; gap: 9px; }
  .mcp-srv-ico { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px; background: #eaf2ff; color: var(--brand); flex: none; }
  .mcp-srv-name { font-size: 13.5px; font-weight: 650; color: var(--ink); }
  .mcp-srv p { margin: 10px 0 12px; font-size: 12.5px; line-height: 1.55; color: var(--ink-muted); }
  .mcp-srv-url { display: flex; align-items: center; gap: 8px; margin-top: auto; padding: 8px 10px; border: 1px solid var(--hair); border-radius: 7px; background: var(--panel); }
  .mcp-srv-url code { flex: 1; min-width: 0; font-size: 12px; color: var(--ink-body); overflow-wrap: anywhere; }
  .mcp-tag { display: inline-flex; align-items: center; padding: 3px 8px; border-radius: 999px; font-size: 10.5px; font-weight: 650; white-space: nowrap; }
  .mcp-tag-open { background: #edf8f2; color: #16875b; }
  .mcp-tag-auth { background: #eaf2ff; color: var(--brand); }
  .mcp-scope-list { display: flex; flex-wrap: wrap; gap: 5px; }
  .mcp-scope { display: inline-flex; align-items: center; padding: 3px 7px; border: 1px solid #dce5f5; border-radius: 5px; background: #fff; font-size: 11px; font-weight: 600; color: var(--ink-body); white-space: nowrap; }
  .mcp-empty { border: 1px dashed var(--hair); border-radius: 10px; background: var(--panel); padding: 22px; text-align: center; font-size: 13px; color: var(--ink-muted); }
  .mcp-note { display: flex; align-items: flex-start; gap: 10px; padding: 13px 14px; border: 1px solid #ffd8a8; border-radius: 8px; background: #fff8ef; }
  .mcp-note > span { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: #ffe8cc; color: #b25e02; flex: none; }
  .mcp-note strong { display: block; font-size: 13px; line-height: 1.4; color: var(--ink); }
  .mcp-note p { margin: 3px 0 0; font-size: 12.5px; line-height: 1.55; color: var(--ink-body); }
  .mcp-reveal { display: flex; align-items: center; gap: 8px; padding: 11px 12px; border: 1px solid var(--hair); border-radius: 8px; background: var(--panel); }
  .mcp-reveal code { flex: 1; min-width: 0; font-size: 12.5px; color: var(--ink); overflow-wrap: anywhere; }
  @media (max-width: 860px) { .mcp-srv-grid { grid-template-columns: 1fr; } }
  `;

  function renderAiMcp() {
    const canManage = mcpRole() === 'Owner' || mcpRole() === 'Admin';
    const servers = MCP_SERVERS.map((s) =>
      '<article class="mcp-srv' + (s.soon ? ' mcp-srv-soon' : '') + '">' +
        (s.soon ? '<div class="mcp-srv-soon-mask" aria-hidden="true"><span>Coming soon</span></div>' : '') +
        '<div class="mcp-srv-top"><span class="mcp-srv-ico">' + I.globe + '</span>' +
          '<span class="mcp-srv-name">' + esc(s.name) + '</span>' +
          '<span class="mcp-tag ' + (s.auth === 'none' ? 'mcp-tag-open' : 'mcp-tag-auth') + '" style="margin-left:auto">' +
            (s.auth === 'none' ? 'No sign-in' : s.auth === 'token' ? 'Token only' : 'Sign-in required') + '</span></div>' +
        '<p>' + esc(s.desc) + '</p>' +
        '<div class="mcp-srv-url"><code>' + esc(s.url) + '</code>' +
          '<button class="btn btn-gray" data-copy-server="' + esc(s.url) + '"' + (s.soon ? ' disabled' : '') + '>Copy</button></div>' +
      '</article>').join('');

    const connRows = mcpConnections.map((c) =>
      '<tr><td><div style="font-weight:600;color:var(--ink)">' + esc(c.host) + '</div>' +
          '<div class="muted" style="font-size:12px;margin-top:2px">' + esc(c.by) + ' · ' + esc(c.role) + '</div></td>' +
        '<td><div class="mcp-scope-list">' + c.scopes.map((s) => '<span class="mcp-scope">' + esc(s) + '</span>').join('') + '</div></td>' +
        '<td>' + esc(mcpShopScope(c.shops)) + '</td>' +
        '<td>' + esc(c.lastUsed) + '</td>' +
        '<td><div class="flex items-center gap-2">' +
          '<button class="btn btn-gray" data-conn-shops="' + c.id + '">Shop access</button>' +
          '<button class="set-icon-btn danger" title="Revoke" data-conn-revoke="' + c.id + '">' + I.trash + '</button>' +
        '</div></td></tr>').join('');

    const tokenRows = mcpTokens.map((t) =>
      '<tr><td><div style="font-weight:600;color:var(--ink)">' + esc(t.purpose) + '</div>' +
          '<div class="muted" style="font-size:12px;margin-top:2px">Created ' + esc(t.created) + '</div></td>' +
        '<td>' + esc(t.server) + '</td><td>' + esc(t.shop) + '</td><td>' + esc(t.lastUsed) + '</td>' +
        '<td><button class="set-icon-btn danger" title="Revoke" data-token-revoke="' + t.id + '">' + I.trash + '</button></td></tr>').join('');

    paint('<style>' + MCP_STYLES + '</style><div class="mcp-stack">' +
      pageHead('AI and MCP', 'Let your AI assistant read and operate this workspace over the Model Context Protocol.') +

      (canManage ? '' :
        '<div class="mcp-note"><span>' + I.info + '</span><div><strong>Only the Owner and Admin can manage connections</strong>' +
        '<p>You can see the server addresses, but you cannot authorize a host or issue a token with your current role.</p></div></div>') +

      '<div class="mcp-card">' +
        '<div class="mcp-card-head"><div><strong>Server addresses</strong>' +
          '<small>Add each address separately in your AI host. Guide needs no sign-in; the others ask you to authorize first.</small></div></div>' +
        '<div class="mcp-srv-grid">' + servers + '</div>' +
      '</div>' +

      '<div class="mcp-card">' +
        '<div class="mcp-card-head"><div><strong>Authorized connections</strong>' +
          '<small>A connection can never do more than the person who authorized it. Revoking takes effect immediately.</small></div>' +
          (canManage ? '<button class="btn btn-primary" data-mcp-authorize>Authorize a host</button>' : '') + '</div>' +
        (mcpConnections.length
          ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Host and authorized by</th><th>Scopes</th>' +
            '<th style="width:150px">Shop access</th><th style="width:120px">Last used</th><th style="width:170px">Action</th>' +
            '</tr></thead><tbody>' + connRows + '</tbody></table></div>'
          : '<div class="mcp-empty">No host is connected yet.</div>') +
      '</div>' +

      '<div class="mcp-card">' +
        '<div class="mcp-card-head"><div><strong>MCP tokens</strong>' +
          '<small>For hosts that cannot sign in, such as Cursor, Lovable and Grok CLI. One token covers one server address and one shop.</small></div>' +
          (canManage ? '<button class="btn btn-primary" data-mcp-issue>Issue token</button>' : '') + '</div>' +
        (mcpTokens.length
          ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Purpose</th><th style="width:130px">Server</th>' +
            '<th style="width:160px">Shop scope</th><th style="width:120px">Last used</th><th style="width:80px">Action</th>' +
            '</tr></thead><tbody>' + tokenRows + '</tbody></table></div>'
          : '<div class="mcp-empty">No token has been issued yet.</div>') +
      '</div>' +

      '<div class="mcp-note"><span>' + I.info + '</span><div><strong>What your AI provider can see</strong>' +
        '<p>Once you authorize a host, the shop data covered by the granted scopes is sent to that AI provider to answer your questions. ' +
        'Order tools never return customer email, address or phone. Publishing always asks you to confirm first.</p></div></div>' +

      '<div class="mcp-card"><div class="mcp-card-head"><div><strong>Setup guides</strong>' +
        '<small>Step-by-step instructions for each host, and how to revoke access.</small></div>' +
        '<a class="btn btn-gray" href="help/#guide=mcp-configuration" target="_blank" rel="noopener">Open guides</a></div>' +
        '<div class="muted" style="font-size:12.5px;line-height:1.6">Every connection, revoke, token issue and token revoke is recorded in the activity log.</div>' +
      '</div>' +
    '</div>', false);

    root.querySelectorAll('[data-copy-server]').forEach((b) => b.onclick = () => {
      try { navigator.clipboard.writeText(b.getAttribute('data-copy-server')); } catch (e) {}
      toast('Server address copied');
    });
    const authorize = root.querySelector('[data-mcp-authorize]');
    if (authorize) authorize.onclick = openMcpAuthorizeModal;
    const issue = root.querySelector('[data-mcp-issue]');
    if (issue) issue.onclick = openMcpTokenModal;
    root.querySelectorAll('[data-conn-shops]').forEach((b) => b.onclick = () => openMcpShopAccessModal(b.getAttribute('data-conn-shops')));
    root.querySelectorAll('[data-conn-revoke]').forEach((b) => b.onclick = () => revokeMcpConnection(b.getAttribute('data-conn-revoke')));
    root.querySelectorAll('[data-token-revoke]').forEach((b) => b.onclick = () => revokeMcpToken(b.getAttribute('data-token-revoke')));
  }

  // Authorization happens in the host, not here: this only explains the handoff.
  function openMcpAuthorizeModal() {
    modal({
      title: 'Authorize a host', width: 560, okText: 'Done',
      body:
        '<div class="muted" style="font-size:13px;line-height:1.65">Authorization starts in your AI host, not in this page.</div>' +
        '<ol style="margin:14px 0 0;padding-left:20px;font-size:13px;line-height:1.75;color:var(--ink-body)">' +
          '<li>Copy the server address you want to connect.</li>' +
          '<li>Add it as a connector in Claude, ChatGPT or Cursor.</li>' +
          '<li>The host opens a BestCheckout sign-in page, where you approve the requested access.</li>' +
          '<li>Come back here to narrow which shops that connection may read.</li>' +
        '</ol>' +
        '<div class="mcp-note" style="margin-top:16px"><span>' + I.info + '</span><div>' +
          '<strong>You approve your whole account, then narrow it here</strong>' +
          '<p>The approval screen covers every shop you can already access. Use Shop access on the connection to restrict it afterwards, with no need to authorize again.</p>' +
        '</div></div>',
      hideCancel: true,
      onOk: (_m, close) => close(),
    });
  }

  function openMcpShopAccessModal(id) {
    const conn = mcpConnections.find((c) => c.id === id);
    if (!conn) return;
    const all = conn.shops === 'all';
    const rows = mcpShops().map((s, i) =>
      '<label class="set-radio2' + (all || conn.shops.indexOf(s.name) >= 0 ? ' on' : '') + '" style="margin-bottom:8px">' +
        '<input type="checkbox" data-mcp-shop="' + i + '"' + (all || conn.shops.indexOf(s.name) >= 0 ? ' checked' : '') + '/>' +
        '<span><span style="display:block;font-weight:600;color:var(--ink)">' + esc(s.name) + '</span>' +
        '<span class="muted" style="font-size:12px">' + esc(s.url) + '</span></span></label>').join('');
    modal({
      title: 'Shop access for ' + conn.host, width: 520, okText: 'Save',
      body: '<div class="muted" style="font-size:13px;line-height:1.6;margin-bottom:14px">' +
        'Requests for a shop that is not selected fail immediately. This never grants more than the authorizing member can access.</div>' + rows,
      onOk: (m, close) => {
        const picked = mcpShops().filter((s, i) => m.querySelector('[data-mcp-shop="' + i + '"]').checked).map((s) => s.name);
        if (!picked.length) { toast('Select at least one shop'); return; }
        conn.shops = picked.length === mcpShops().length ? 'all' : picked;
        close(); toast('Shop access updated'); renderAiMcp();
      },
    });
  }

  function revokeMcpConnection(id) {
    const conn = mcpConnections.find((c) => c.id === id);
    if (!conn) return;
    confirm({
      title: 'Revoke this connection?', okText: 'Revoke', danger: true,
      content: conn.host + ' loses access right away. Anyone using it will have to authorize again.',
      onOk: () => {
        mcpConnections = mcpConnections.filter((c) => c.id !== id);
        toast('Connection revoked'); renderAiMcp();
      },
    });
  }

  function revokeMcpToken(id) {
    const token = mcpTokens.find((t) => t.id === id);
    if (!token) return;
    confirm({
      title: 'Revoke this token?', okText: 'Revoke', danger: true,
      content: 'Any host still using "' + token.purpose + '" stops working immediately.',
      onOk: () => {
        mcpTokens = mcpTokens.filter((t) => t.id !== id);
        toast('Token revoked'); renderAiMcp();
      },
    });
  }

  function openMcpTokenModal() {
    const serverOptions = MCP_SERVERS.filter((s) => s.auth !== 'none')
      .map((s) => '<option value="' + esc(s.name) + '">' + esc(s.name) + '</option>').join('');
    const shopOptions = mcpShops().map((s) => '<option value="' + esc(s.name) + '">' + esc(s.name) + '</option>').join('');
    modal({
      title: 'Issue MCP token', width: 520, okText: 'Issue token',
      body:
        '<div class="sp-field"><label class="sp-label">Server</label>' +
          '<select id="mcp-t-server" class="sp-input">' + serverOptions + '</select>' +
          '<div class="muted" style="font-size:12px;margin-top:5px">A token works on one server address only.</div></div>' +
        '<div class="sp-field"><label class="sp-label">Shop</label>' +
          '<select id="mcp-t-shop" class="sp-input">' + shopOptions + '</select>' +
          '<div class="muted" style="font-size:12px;margin-top:5px">A token works on one shop only.</div></div>' +
        '<div class="sp-field"><label class="sp-label">Purpose</label>' +
          '<input id="mcp-t-purpose" class="sp-input" maxlength="60" placeholder="Example: Cursor local development"/>' +
          '<div class="sp-err" data-err="mcp-t-purpose"></div></div>',
      onOk: (m, close) => {
        const purpose = m.querySelector('#mcp-t-purpose').value.trim();
        setErr(m, 'mcp-t-purpose', '');
        if (!purpose) { setErr(m, 'mcp-t-purpose', 'Please enter a purpose'); return; }
        const server = m.querySelector('#mcp-t-server').value;
        const shop = m.querySelector('#mcp-t-shop').value;
        mcpTokens.push({
          id: 't' + (Date.now() % 100000), server, shop, purpose,
          created: 'Sep 7, 2026', lastUsed: 'Never used',
        });
        close(); renderAiMcp(); revealMcpToken(server, shop);
      },
    });
  }

  // The plaintext token is shown exactly once and can never be read again.
  function revealMcpToken(server, shop) {
    const value = 'bcmcp_' + server.toLowerCase().replace(/[^a-z]/g, '') + '_' + Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 10);
    const ref = modal({
      title: 'Copy your token now', width: 540, okText: 'I have copied it', hideCancel: true,
      body:
        '<div class="mcp-note" style="margin-bottom:14px"><span>' + I.info + '</span><div>' +
          '<strong>This is the only time the token is shown</strong>' +
          '<p>Store it in the host configuration straight away. If you lose it, revoke this token and issue a new one.</p>' +
        '</div></div>' +
        '<div class="mcp-reveal"><code>' + esc(value) + '</code>' +
          '<button class="btn btn-gray" data-mcp-copy-token>Copy</button></div>' +
        '<div class="muted" style="font-size:12.5px;line-height:1.6;margin-top:12px">' +
          esc(server) + ' · ' + esc(shop) + ' · send it as the Authorization header.</div>',
      onOk: (_m, close) => close(),
    });
    ref.m.querySelector('[data-mcp-copy-token]').onclick = () => {
      try { navigator.clipboard.writeText(value); } catch (e) {}
      toast('Token copied');
    };
  }

  function renderBilling() {
    if (!window.BestCheckoutBilling) return;
    window.BestCheckoutBilling.render({
      root: root,
      rest: curRest,
      paint: paint,
      esc: esc,
      toast: toast,
      modal: modal,
      storeName: (window.SITE && window.SITE.store) || 'Lavender Labs',
      role: (window.SITE && window.SITE.role) || 'Owner'
    });
  }

  // ===========================================================================
  // KLAVIYO — same checkout events already sent to Meta, GA4 and GTM
  // ===========================================================================
  const SHOPIFY_KLAVIYO_EVENTS = [
    { group: 'Shopify storefront', name: 'Active on Site', detail: 'An identified visitor is on the store.' },
    { group: 'Shopify storefront', name: 'Viewed Product', detail: 'An identified visitor opens a product page.' },
    { group: 'Shopify storefront', name: 'Viewed Collection', detail: 'An identified visitor opens a collection.' },
    { group: 'Shopify storefront', name: 'Submitted Search', detail: 'An identified visitor submits a search.' },
    { group: 'Shopify storefront', name: 'Added to Cart', detail: 'An identified visitor adds an item to the cart.' },
    { group: 'Shopify orders', name: 'Placed Order', detail: 'An order is created in Shopify. This is the revenue metric.' },
    { group: 'Shopify orders', name: 'Ordered Product', detail: 'One event for each product on that order.' },
    { group: 'Shopify orders', name: 'Fulfilled Order', detail: 'The order is fulfilled.' },
    { group: 'Shopify orders', name: 'Fulfilled Partial Order', detail: 'Part of the order is fulfilled.' },
    { group: 'Shopify orders', name: 'Cancelled Order', detail: 'The order is cancelled before fulfillment.' },
    { group: 'Shopify orders', name: 'Refunded Order', detail: 'The order is refunded in full. A partial refund does not send this event.' },
    { group: 'Shopify orders', name: 'Confirmed Shipment', detail: 'The carrier is notified. Shopify only provides this for some carriers.' },
    { group: 'Shopify orders', name: 'Marked Out for Delivery', detail: 'The shipment is out for delivery. Shopify only provides this for some carriers.' },
    { group: 'Shopify orders', name: 'Delivered Shipment', detail: 'The shipment is delivered. Shopify only provides this for some carriers.' },
  ];
  const KLAVIYO_EVENTS = [
    { group: 'Checkout', id: 'begin_checkout', label: 'Checkout started', metric: 'begin_checkout',
      when: 'Once per checkout, the first time a valid email is captured.',
      props: 'CheckoutURL, $value, Items, Item Count, Currency, Funnel, Discount codes' },
    { group: 'Checkout', id: 'checkout_contact_info', label: 'Contact information', metric: 'checkout_contact_info',
      when: 'The email passes validation on the checkout page.',
      props: '$value, Items, Item Count, Currency, Checkout type' },
    { group: 'Checkout', id: 'add_shipping_info', label: 'Shipping information', metric: 'add_shipping_info',
      when: 'A shipping method is selected.',
      props: 'Shipping method, Shipping price, Country, $value' },
    { group: 'Checkout', id: 'add_payment_info', label: 'Payment information', metric: 'add_payment_info',
      when: 'A payment method is selected, before the charge.',
      props: 'Payment method, $value, Items, Currency' },
    { group: 'After payment', id: 'post_purchase_offer_view', label: 'Post-purchase offer', metric: 'post_purchase_offer_view',
      when: 'An upsell or downsell offer is shown. Once per offer step.',
      props: 'Offer name, Offer type, Product, Price' },
    { group: 'After payment', id: 'post_purchase_offer_accept', label: 'Post-purchase offer accepted', metric: 'post_purchase_offer_accept',
      when: 'The buyer accepts the offer and the add-on purchase succeeds.',
      props: 'Offer name, Offer type, Product, Price, Order ID' },
    { group: 'After payment', id: 'post_purchase_offer_decline', label: 'Post-purchase offer declined', metric: 'post_purchase_offer_decline',
      when: 'The buyer declines the offer and moves to the next step.',
      props: 'Offer name, Offer type, Product, Price' },
    { group: 'After payment', id: 'purchase', label: 'Completed purchase', metric: 'purchase',
      when: 'Payment succeeds. Sent once per order. purchase_stage is checkout, upsell, or downsell.',
      props: '$value, Order ID, purchase_stage, Items, Currency, Funnel' },
    { group: 'Subscription contract', id: 'subscription_started', label: 'Subscription started', metric: 'subscription_started',
      when: 'A BestCheckout contract is created after the first successful payment.',
      props: 'Contract ID, Plan, Product, Amount, Billing cycle' },
    { group: 'Subscription contract', id: 'subscription_renewed', label: 'Subscription renewed', metric: 'subscription_renewed',
      when: 'A later billing cycle is charged. The Shopify order still sends Placed Order.',
      props: 'Contract ID, Order ID, Amount, Billing cycle' },
    { group: 'Subscription contract', id: 'subscription_payment_failed', label: 'Subscription payment failed', metric: 'subscription_payment_failed',
      when: 'A renewal charge fails and the contract becomes Past due.',
      props: 'Contract ID, Amount, Billing cycle' },
    { group: 'Subscription contract', id: 'subscription_cancelled', label: 'Subscription cancelled', metric: 'subscription_cancelled',
      when: 'The contract is cancelled. No further charges are scheduled.',
      props: 'Contract ID, Plan, Product' },
  ];
  if (window.I18N && window.I18N.extend) {
    window.I18N.extend({
      'BestCheckout sends checkout and subscription contract events to Klaviyo.': '由 BestCheckout 发送结账和订阅合同事件给 Klaviyo。',
      'Subscription contract': '订阅合同',
      'Subscription started': '订阅开始',
      'A BestCheckout contract is created after the first successful payment.': '首次支付成功后生成 BestCheckout 合同。',
      'Subscription renewed': '订阅续费',
      'A later billing cycle is charged. The Shopify order still sends Placed Order.': '后续周期扣款成功。Shopify 订单仍会发送 Placed Order。',
      'Subscription payment failed': '订阅扣款失败',
      'A renewal charge fails and the contract becomes Past due.': '续费扣款失败，合同变为 Past due。',
      'Subscription cancelled': '订阅取消',
      'The contract is cancelled. No further charges are scheduled.': '合同已取消，不再扣款。',
      'BestCheckout stops sending new events. Flows already in Klaviyo stay as they are.': 'BestCheckout 会停止发送新事件。Klaviyo 里已经建好的 Flow 保持不变。',
      'After Klaviyo is connected, BestCheckout sends checkout and subscription contract events to Klaviyo.': '连接 Klaviyo 之后，BestCheckout 发送结账和订阅合同事件给 Klaviyo。',
      'Connected to': '已连接到',
      'These are the checkout events BestCheckout already sends to Meta, GA4, and GTM. Klaviyo receives each one under its own metric name.': '这些是 BestCheckout 已经发给 Meta、GA4 和 GTM 的结账事件。Klaviyo 会按各自的指标名接收。',
      'Events in this Klaviyo account': '这个 Klaviyo 账号里的事件',
      'Shopify Klaviyo app': 'Shopify 的 Klaviyo 应用',
      'Sent by the Klaviyo app installed on Shopify.': '由安装在 Shopify 上的 Klaviyo 应用发送。',
      'Shopify storefront': '店铺前台',
      'Shopify checkout': 'Shopify 结账',
      'Shopify orders': 'Shopify 订单',
      'An identified visitor is on the store.': '已识别的访客在店铺里。',
      'An identified visitor opens a product page.': '已识别的访客打开商品页。',
      'An identified visitor opens a collection.': '已识别的访客打开商品系列。',
      'An identified visitor submits a search.': '已识别的访客提交搜索。',
      'An identified visitor adds an item to the cart.': '已识别的访客把商品加入购物车。',
      'The buyer enters an email or phone on Shopify checkout. A buyer who enters BestCheckout does not trigger this event.': '买家在 Shopify 结账页留下邮箱或电话。进入 BestCheckout 的买家不会触发这条。',
      'An order is created in Shopify. This is the revenue metric.': '订单在 Shopify 创建。收入以这条为准。',
      'One event for each product on that order.': '该订单里每个商品一条。',
      'The order is fulfilled.': '订单已履约。',
      'Part of the order is fulfilled.': '订单部分履约。',
      'The order is cancelled before fulfillment.': '订单在履约前取消。',
      'The order is refunded in full. A partial refund does not send this event.': '订单全额退款。部分退款不发这条。',
      'The carrier is notified. Shopify only provides this for some carriers.': '承运商收到通知。Shopify 只对部分承运商提供这条。',
      'The shipment is out for delivery. Shopify only provides this for some carriers.': '正在派送。Shopify 只对部分承运商提供这条。',
      'The shipment is delivered. Shopify only provides this for some carriers.': '已送达。Shopify 只对部分承运商提供这条。',
      'BestCheckout does not send storefront, fulfillment, shipment, or refund events.': 'BestCheckout 不发送店头、履约、物流和退款事件。',
      'purchase is not the revenue metric. Revenue stays on Placed Order.': 'purchase 不作为收入指标。收入仍看 Placed Order。',
      'Turn these BestCheckout events on or off. This does not change the Shopify Klaviyo app.': '在这里开关 BestCheckout 的事件。这里不会改动 Shopify 的 Klaviyo 应用。',
      "Shopify's abandoned checkout flow uses Checkout Started. Buyers on BestCheckout do not trigger it.": 'Shopify 的弃单 Flow 用的是 Checkout Started。走 BestCheckout 的买家不会触发它。',
      'After payment': '付款之后',
      'Klaviyo metric': 'Klaviyo 指标',
      'Once per checkout, the first time a valid email is captured.': '每次结账只发一次，在第一次拿到有效邮箱时发送。',
      'The email passes validation on the checkout page.': '结账页邮箱校验通过时发送。',
      'A shipping method is selected.': '选择配送方式时发送。',
      'A payment method is selected, before the charge.': '选择支付方式、扣款之前发送。',
      'Payment succeeds. Sent once per order. purchase_stage is checkout, upsell, or downsell.': '支付成功后发送，每笔订单一次。purchase_stage 为 checkout、upsell 或 downsell。',
      'An upsell or downsell offer is shown. Once per offer step.': '展示加售或降级售优惠时发送，每个优惠步骤一次。',
      'The buyer accepts the offer and the add-on purchase succeeds.': '买家接受优惠且追加购买成功时发送。',
      'The buyer declines the offer and moves to the next step.': '买家拒绝优惠并进入下一步时发送。',
      'Post-purchase offer accepted': '接受购后优惠',
      'Post-purchase offer declined': '拒绝购后优惠',
      'Connect Klaviyo': '连接 Klaviyo',
      'Klaviyo connected': 'Klaviyo 已连接',
      'Disconnect Klaviyo?': '断开 Klaviyo？',
      'BestCheckout stops sending new checkout events. Flows already in Klaviyo stay as they are.': 'BestCheckout 会停止发送新的结账事件。Klaviyo 里已经建好的 Flow 保持不变。',
      'Klaviyo disconnected': 'Klaviyo 已断开',
      'Turn on an event before sending a test.': '请先打开一个事件，再发送测试。',
      'Send a test event': '发送测试事件',
      'Klaviyo lists a metric only after it receives that event once.': 'Klaviyo 要先收到一次事件，这条指标才会出现在 Flow 里。',
      'Email': '邮箱',
      'Klaviyo drops example.com and test.com addresses. Use a real inbox.': 'Klaviyo 会丢弃 example.com 和 test.com 邮箱。请使用真实邮箱。',
      'Enter an email address.': '请输入邮箱。',
      'Enter a valid email address.': '请输入有效的邮箱地址。',
      'Test event sent': '测试事件已发送',
      'Event accepted': '已接收',
      'No recent events.': '暂无最近事件。',
      'Account:': '账户：',
      'Connected at': '连接时间',
      'Recent events': '最近发送',
      'Abandoned checkout flow': '弃单 Flow',
      'In Klaviyo, open Flows, choose Create flow, then Create from scratch.': '在 Klaviyo 打开 Flows，选择 Create flow，再选择 Create from scratch。',
      'Set the trigger to Metric, then choose begin_checkout.': '触发器选 Metric，再选择 begin_checkout。',
      'Add a flow filter: purchase is zero times since starting this flow.': '添加 Flow 过滤器：自进入 Flow 以来，purchase 为 0 次。',
      'If the store also uses Shopify Placed Order, add the same filter for that metric.': '如果店铺也在用 Shopify 的 Placed Order，同样加上这条指标的过滤器。',
      'In the email, set the button link to {{ event.CheckoutURL }}.': '在邮件里，把按钮链接设为 {{ event.CheckoutURL }}。',
      'Other flows you can start from these events': '还可以用这些事件另建 Flow',
      'add_payment_info: the buyer reached payment and has not purchased.': 'add_payment_info：买家已经选择支付方式，但还没有购买。',
      'post_purchase_offer_decline: follow up after an upsell or downsell is declined.': 'post_purchase_offer_decline：加售或降级售被拒绝后跟进。',
      'purchase: post-purchase. Filter purchase_stage to checkout, upsell, or downsell.': 'purchase：购买之后。用 purchase_stage 过滤 checkout、upsell 或 downsell。',
      'Connected': '已连接',
    });
  }

  function klaviyoState() {
    if (!D.klaviyo) {
      D.klaviyo = { connected: false, accountName: '', enabled: {}, deliveries: [] };
    }
    D.klaviyo.enabled = D.klaviyo.enabled || {};
    KLAVIYO_EVENTS.forEach((ev) => {
      if (typeof D.klaviyo.enabled[ev.id] !== 'boolean') D.klaviyo.enabled[ev.id] = true;
    });
    D.klaviyo.deliveries = D.klaviyo.deliveries || [];
    return D.klaviyo;
  }
  function klaviyoWhen(at) {
    try {
      return new Date(at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  }
  function klaviyoNow() {
    const d = new Date();
    const two = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()) + ':' + two(d.getSeconds());
  }
  function klaviyoStoreName() {
    return (window.SITE && window.SITE.store) || 'Lavender Labs';
  }
  const KLAVIYO_LOG_PAGE = { page: 1, size: 20, store: '' };
  function klaviyoMockRows(count, emails) {
    const metrics = ['begin_checkout', 'checkout_contact_info', 'add_shipping_info', 'add_payment_info', 'post_purchase_offer_view', 'post_purchase_offer_accept', 'post_purchase_offer_decline', 'purchase', 'subscription_started', 'subscription_renewed', 'subscription_payment_failed', 'subscription_cancelled'];
    const start = Date.parse('2026-11-13T02:40:00Z');
    const rows = [];
    for (let i = 0; i < count; i++) {
      rows.push({ at: start - i * 5 * 3600000, metric: metrics[i % metrics.length], email: emails[i % emails.length] });
    }
    return rows;
  }
  const KLAVIYO_STORE_LOGS = {
    'Lavender Labs': klaviyoMockRows(28, ['avery@lavenderlabs.co', 'mina.chen@fieldmail.com', 'jordan@northline.co', 'samira@harborandco.com', 'leo@kilnmail.com']),
    'Plover Studio': klaviyoMockRows(6, ['hello@ploverstudio.com', 'noah@ploverstudio.com', 'iris@studioplover.com']),
  };
  function klaviyoLogRows() {
    const store = klaviyoStoreName();
    if (KLAVIYO_LOG_PAGE.store !== store) {
      KLAVIYO_LOG_PAGE.store = store;
      KLAVIYO_LOG_PAGE.page = 1;
    }
    return KLAVIYO_STORE_LOGS[store] || [];
  }

  function renderKlaviyo() {
    const k = klaviyoState();
    const scroll = root ? root.scrollTop : 0;
    const status = !k.connected
      ? '<span class="pill pill-gray"><span class="dot"></span>Not connected</span>'
      : '<span class="pill pill-green"><span class="dot"></span>Connected</span>';
    const actions = k.connected
      ? '<button type="button" class="btn btn-default" data-kv-disconnect>Disconnect</button>'
      : '<button type="button" class="btn btn-primary" data-kv-connect>Connect</button>';
    const account = k.connected
      ? '<p class="kv-account"><span>Account:</span> <span class="i18n-skip">' + esc(k.accountName || 'Klaviyo') + '</span>' +
          (k.connectedAt ? ' · <span>Connected at</span> <span class="i18n-skip">' + esc(k.connectedAt) + '</span>' : '') + '</p>'
      : '';
    let lastGroup = '';
    const bcRows = KLAVIYO_EVENTS.map((ev) => {
      const on = k.enabled[ev.id] !== false;
      const head = ev.group !== lastGroup
        ? (lastGroup = ev.group, '<div class="kv-group">' + esc(ev.group) + '</div>')
        : '';
      return head +
        '<div class="kv-line kv-ctrl' + (on ? '' : ' off') + '">' +
          '<button type="button" class="kv-send" data-kv-event="' + esc(ev.id) + '" role="switch" aria-checked="' + (on ? 'true' : 'false') + '" aria-label="' + esc(ev.label) + '"' + (k.connected ? '' : ' disabled') + '><span class="set-switch' + (on ? ' on' : '') + '"><span class="set-knob"></span></span></button>' +
          '<div class="kv-main"><div class="kv-name">' + esc(ev.label) + ' <span class="kv-metric i18n-skip">' + esc(ev.metric) + '</span></div>' +
            '<div class="kv-when">' + esc(ev.when) + '</div></div>' +
        '</div>';
    }).join('');
    const sourceRows = (items) => {
      let last = '';
      return items.map((item) => {
        const head = item.group !== last
          ? (last = item.group, '<div class="kv-group">' + esc(item.group) + '</div>')
          : '';
        return head + '<div class="kv-line"><div class="kv-name"><span class="i18n-skip">' + esc(item.name) + '</span></div><div class="kv-when">' + esc(item.detail) + '</div></div>';
      }).join('');
    };
    const logAll = klaviyoLogRows();
    const logPages = Math.max(1, Math.ceil(logAll.length / KLAVIYO_LOG_PAGE.size) || 1);
    if (KLAVIYO_LOG_PAGE.page > logPages) KLAVIYO_LOG_PAGE.page = logPages;
    if (KLAVIYO_LOG_PAGE.page < 1) KLAVIYO_LOG_PAGE.page = 1;
    const logSlice = logAll.slice((KLAVIYO_LOG_PAGE.page - 1) * KLAVIYO_LOG_PAGE.size, KLAVIYO_LOG_PAGE.page * KLAVIYO_LOG_PAGE.size);
    const logRows = logSlice.length
      ? logSlice.map((row) =>
          '<tr><td>' + esc(klaviyoWhen(row.at)) + '</td><td class="i18n-skip">' + esc(row.metric) + '</td><td class="i18n-skip">' + esc(row.email) + '</td></tr>'
        ).join('')
      : '<tr><td colspan="3" class="kv-empty">No recent events.</td></tr>';
    const logPagerItem = (label, page, opts) => {
      opts = opts || {};
      return '<span class="pg-item' + (opts.active ? ' active' : '') + (opts.disabled ? ' disabled' : '') + '"' +
        (opts.disabled ? '' : ' data-kv-page="' + page + '"') + '>' + label + '</span>';
    };
    let logPagerNums = '';
    for (let p = 1; p <= logPages; p++) logPagerNums += logPagerItem(String(p), p, { active: p === KLAVIYO_LOG_PAGE.page });
    const logPager = logPages > 1
      ? '<div class="pg">' + logPagerItem('‹', KLAVIYO_LOG_PAGE.page - 1, { disabled: KLAVIYO_LOG_PAGE.page <= 1 }) + logPagerNums +
          logPagerItem('›', KLAVIYO_LOG_PAGE.page + 1, { disabled: KLAVIYO_LOG_PAGE.page >= logPages }) +
          '<select class="pg-size" id="kv-pgsize">' + [20, 50, 100].map((s) => '<option value="' + s + '"' + (s === KLAVIYO_LOG_PAGE.size ? ' selected' : '') + '>' + s + ' / page</option>').join('') + '</select></div>'
      : '';
    const logFoot = logAll.length
      ? '<div class="kv-log-foot"><span class="muted" style="font-size:13px">Total ' + logAll.length + ' records</span>' + logPager + '</div>'
      : '';
    paint(
      '<style>' + IG_STYLES + '</style><div class="mb-4">' + igHead('Klaviyo', '<span>Use checkout, post-purchase and subscription events in your Klaviyo flows.</span> <a href="help/#guide=klaviyo" target="_blank" rel="noopener">Learn more</a>', '', 'klaviyo') + '</div>' +
      '<section class="kv-card"><div class="kv-head"><span class="kv-mark" aria-hidden="true"><svg viewBox="0 0 116 77" width="26" height="17"><path fill="#fff" d="M0 0h116L92 38.5 116 77H0z"/></svg></span><div><h2>Klaviyo</h2><p>After Klaviyo is connected, BestCheckout sends checkout and subscription contract events to Klaviyo.</p></div><div class="kv-actions">' + status + actions + '</div></div>' + account + '</section>' +
      '<section class="kv-card"><div class="kv-name">Events in this Klaviyo account</div>' +
        '<div class="kv-split">' +
          '<div class="kv-source"><h3>Shopify Klaviyo app</h3><p class="kv-when">Sent by the Klaviyo app installed on Shopify.</p>' +
            sourceRows(SHOPIFY_KLAVIYO_EVENTS) +
          '</div>' +
          '<div class="kv-source"><h3>BestCheckout</h3><p class="kv-when">BestCheckout sends checkout and subscription contract events to Klaviyo.</p>' +
            bcRows +
          '</div>' +
        '</div></section>' +
      '<section class="kv-card kv-log-card"><div class="kv-log-head"><span class="kv-log-ico" aria-hidden="true">' + svg('<path d="M6 2h9l5 5v15H6z"/><path d="M15 2v5h5"/><path d="M8 13h8M8 17h6"/>') + '</span><div class="kv-name">Recent events</div></div><table class="kv-log"><thead><tr><th>Time</th><th>Klaviyo metric</th><th>Email</th></tr></thead><tbody>' + logRows + '</tbody></table>' + logFoot + '</section>'
    );
    if (root) root.scrollTop = scroll;
    igWire();
    const on = (sel, fn) => root.querySelectorAll(sel).forEach((el) => { el.onclick = fn; });
    on('[data-kv-connect]', () => openKlaviyoConnect());
    on('[data-kv-disconnect]', () => disconnectKlaviyo());
    on('[data-kv-event]', (e) => {
      const id = e.currentTarget.getAttribute('data-kv-event');
      k.enabled[id] = !k.enabled[id];
      renderKlaviyo();
    });
    on('[data-kv-page]', (e) => {
      const page = Number(e.currentTarget.getAttribute('data-kv-page'));
      if (!page || page < 1) return;
      KLAVIYO_LOG_PAGE.page = page;
      renderKlaviyo();
    });
    const kvPageSize = root.querySelector('#kv-pgsize');
    if (kvPageSize) kvPageSize.onchange = () => {
      KLAVIYO_LOG_PAGE.size = Number(kvPageSize.value) || 20;
      KLAVIYO_LOG_PAGE.page = 1;
      renderKlaviyo();
    };
  }

  function openKlaviyoConnect() {
    const backdrop = h(
      '<div class="kv-oauth-back">' +
        '<div class="kv-oauth-frame">' +
          '<div class="kv-oauth-url i18n-skip">https://www.klaviyo.com/oauth/authorize</div>' +
          '<div class="kv-oauth i18n-skip">' +
            '<div class="kv-oauth-bar"><span class="kv-oauth-word">klaviyo</span></div>' +
            '<div class="kv-oauth-page">' +
              '<div class="kv-oauth-card">' +
                '<div class="kv-oauth-title">Allow BestCheckout to access your account\'s information</div>' +
                '<div class="kv-oauth-brands">' +
                  '<span class="kv-oauth-app" aria-hidden="true">B</span>' +
                  '<span class="kv-oauth-swap" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#9aa3b2" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h11l-3-3"/><path d="M17 17H6l3 3"/></svg></span>' +
                  '<span class="kv-oauth-flag" aria-hidden="true"><svg viewBox="0 0 116 77" width="22" height="15"><path fill="#fff" d="M0 0h116L92 38.5 116 77H0z"/></svg></span>' +
                '</div>' +
                '<div class="kv-oauth-account">' +
                  '<div><div class="kv-oauth-acct">' + esc(klaviyoStoreName()) + '</div><div class="kv-oauth-current">Current account</div></div>' +
                  '<button type="button" class="kv-oauth-switch">Switch account</button>' +
                '</div>' +
                '<div class="kv-oauth-perm-h">Allow app to access the following information:</div>' +
                '<div class="kv-oauth-perms">' +
                  '<div><span>Accounts</span><span>View content and information.</span></div>' +
                  '<div><span>Events</span><span>Create, view, edit, and delete content and information.</span></div>' +
                  '<div><span>Profiles</span><span>Create, view, edit, and delete content and information.</span></div>' +
                '</div>' +
                '<p class="kv-oauth-fine">You may be sharing sensitive info with this site or app. You can view or remove access at any time in the app settings on the Integration page.</p>' +
                '<div class="kv-oauth-actions">' +
                  '<button type="button" class="kv-oauth-deny" data-kv-deny>Deny</button>' +
                  '<button type="button" class="kv-oauth-allow" data-kv-allow>Allow</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
    document.body.appendChild(backdrop);
    const finish = () => { document.removeEventListener('keydown', onKey); backdrop.remove(); };
    const onKey = (e) => { if (e.key === 'Escape') finish(); };
    document.addEventListener('keydown', onKey);
    backdrop.querySelector('[data-kv-deny]').onclick = finish;
    backdrop.querySelector('[data-kv-allow]').onclick = () => {
      const k = klaviyoState();
      k.connected = true;
      k.accountName = klaviyoStoreName();
      k.connectedAt = klaviyoNow();
      finish();
      toast('Klaviyo connected');
      renderKlaviyo();
    };
  }

  function disconnectKlaviyo() {
    confirm({
      title: 'Disconnect Klaviyo?', okText: 'Disconnect', danger: true,
      content: 'BestCheckout stops sending new events. Flows already in Klaviyo stay as they are.',
      onOk: () => {
        const k = klaviyoState();
        k.connected = false;
        k.accountName = '';
        k.connectedAt = '';
        toast('Klaviyo disconnected');
        renderKlaviyo();
      },
    });
  }

  // ===========================================================================
  // LANGUAGES — merchant-managed language list and phrase translations.
  // Phrases are the buyer-facing sentences. Where a sentence appears is owned by
  // the field that still uses it, not by a type the merchant picks.
  // ===========================================================================
  let langSub = null;
  const settingsPageHooks = { onDiscard: null, onUpdate: null };
  const LANG_LIST_KW = [
    { value: 'name', label: 'Language name' },
    { value: 'code', label: 'Language code' },
  ];
  const PHRASE_KW = [
    { value: 'source', label: 'English' },
    { value: 'translation', label: 'Translation' },
  ];
  const langListQuery = { kwType: 'name', kw: '', kwApplied: '', status: '' };
  const langPhraseFilter = { lang: '', kwType: 'source', kw: '', kwApplied: '' };
  const langListPager = { page: 1, size: 20 };
  const langPhrasePager = { page: 1, size: 20 };
  const LANG_STYLES = `
  .lang-badge { margin-left: 8px; vertical-align: 1px; }
  .lang-actions { display: flex; justify-content: flex-end; gap: 12px; white-space: nowrap; }
  .lang-eye { display: inline-grid; place-items: center; width: 30px; height: 30px; border: 0; border-radius: 7px; background: transparent; color: var(--ink-muted); cursor: pointer; }
  .lang-eye:hover { background: var(--panel); color: var(--ink); }
  .lang-actions .danger { color: var(--err); }
  .lang-empty { padding: 48px 16px; text-align: center; color: var(--ink-muted); font-size: 13px; }
  .lang-modal-field { margin-bottom: 14px; }
  .lang-modal-field label { display: block; margin-bottom: 6px; font-size: 13.5px; font-weight: 600; }
  .lang-modal-field .input, .lang-modal-field textarea, .lang-modal-field select { width: 100%; box-sizing: border-box; }
  .lang-modal-field textarea { min-height: 64px; padding: 8px 12px; border: 1px solid var(--ctl); border-radius: 8px; font: inherit; color: var(--ink); resize: vertical; }
  .lang-modal-field textarea:focus, .lang-modal-field .input:focus, .lang-modal-field select:focus { outline: none; border-color: var(--brand); }
  .lang-modal-field .err, .lang-modal-field textarea.err { border-color: var(--err); }
  .lang-modal-err { margin-top: 6px; color: var(--err); font-size: 12.5px; line-height: 1.4; }
  .lang-modal-err:empty { display: none; }
  .lang-modal-hint { margin-top: 6px; color: var(--ink-muted); font-size: 12.5px; line-height: 1.45; }
  .lang-en-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 32px; margin-bottom: 6px; }
  .lang-en-row label { margin: 0; }
  .lang-auto-tr { height: 32px; padding: 0 12px; white-space: nowrap; }
  .lang-auto-tr[hidden] { display: none !important; }
  .lang-tr-scroll { max-height: min(46vh, 460px); overflow: auto; padding-right: 2px; }
  .lang-check { display: flex; align-items: center; gap: 8px; font-size: 13.5px; font-weight: 500; }
  .lang-phrase-wrap { overflow: hidden; }
  .lang-phrase-tbl { width: 100%; table-layout: fixed; }
  .lang-phrase-tbl th:nth-child(3), .lang-phrase-tbl td:nth-child(3) { width: 88px; }
  .lang-phrase-tbl.tbl thead th:nth-child(3) { text-align: center; }
  .lang-phrase-tbl .lang-actions { justify-content: center; }
  .lang-list-tbl.tbl thead th:nth-child(4) { text-align: center; }
  .lang-list-tbl .lang-actions { justify-content: center; }
  .lang-phrase-tbl.tbl tbody td { white-space: normal; overflow-wrap: anywhere; line-height: 1.45; vertical-align: top; }
  .lang-phrase-tbl.tbl tbody td:nth-child(3) { white-space: nowrap; vertical-align: middle; }
  .lang-head-action { flex: none; white-space: nowrap; align-self: flex-start; }
  .ccy-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .ccy-meta-k { font-size: 12px; color: var(--ink-muted); }
  .ccy-meta-v { margin-top: 4px; font-size: 14px; font-weight: 600; color: var(--ink); }
  `;

  function langList() { return (D.languages && D.languages.list) || []; }
  function langPhrases() { return (D.languages && D.languages.phrases) || []; }
  function langByCode(code) { return langList().find((item) => item.code === code) || null; }
  function langDefault() { return langList().find((item) => item.default) || langList()[0] || null; }
  function langNextPhraseId() { return 'ph-' + Date.now().toString(36); }
  const LANG_VOLC = {
    es: 'es', fr: 'fr', de: 'de', 'pt-BR': 'pt', 'pt-PT': 'pt', it: 'it', nl: 'nl', pl: 'pl', cs: 'cs',
    sv: 'sv', da: 'da', nb: 'nb', fi: 'fi', ro: 'ro', hu: 'hu', el: 'el', tr: 'tr', ru: 'ru', uk: 'uk',
    'zh-CN': 'zh', 'zh-TW': 'zh-Hant-tw', ja: 'ja', ko: 'ko', vi: 'vi', th: 'th',
    id: 'id', ms: 'ms', hi: 'hi',
  };
  function langShieldVars(text) {
    const kept = [];
    const shielded = text.replace(/\{\{[^{}]+\}\}|\{[^{}]+\}/g, (token) => {
      const mark = '{{' + kept.length + '}}';
      kept.push(token);
      return mark;
    });
    return { shielded, kept };
  }
  function langUnshieldVars(text, kept) {
    return String(text || '').replace(/\{\{(\d+)\}\}/g, (token, index) => kept[Number(index)] || token);
  }
  async function langVolcTranslate(text, target) {
    const res = await fetch('https://translate.volcengineapi.com/?Action=TranslateText&Version=2020-06-01', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ SourceLanguage: 'en', TargetLanguage: target, TextList: [text] }),
    });
    const data = await res.json();
    const translated = data && data.TranslationList && data.TranslationList[0] && data.TranslationList[0].Translation;
    if (!res.ok || !translated) throw new Error('translate failed');
    return translated;
  }
  function langSyncAutoButton(m) {
    const source = (m.querySelector('#lang-phrase-source').value || '').trim();
    const btn = m.querySelector('#lang-auto-tr');
    if (btn && !btn.disabled) btn.hidden = !source;
  }
  async function langFillTranslations(m) {
    const btn = m.querySelector('#lang-auto-tr');
    const source = (m.querySelector('#lang-phrase-source').value || '').trim();
    if (!source || !btn || btn.disabled) return;
    btn.disabled = true;
    btn.textContent = 'Translating...';
    if (window.I18N && window.I18N.apply) window.I18N.apply(btn);
    const shielded = langShieldVars(source);
    const queue = Array.from(m.querySelectorAll('[data-phrase-tr]'));
    let ok = 0;
    let failed = 0;
    async function worker() {
      while (queue.length) {
        const input = queue.shift();
        const target = LANG_VOLC[input.getAttribute('data-phrase-tr')];
        if (!target) { failed += 1; continue; }
        try {
          const translated = await langVolcTranslate(shielded.shielded, target);
          input.value = langUnshieldVars(translated, shielded.kept).trim();
          ok += 1;
        } catch (err) {
          failed += 1;
        }
      }
    }
    await Promise.all([worker(), worker(), worker(), worker(), worker()]);
    btn.disabled = false;
    btn.textContent = 'Auto-translate';
    if (window.I18N && window.I18N.apply) window.I18N.apply(btn);
    langSyncAutoButton(m);
    if (!ok) toast('Couldn\'t translate this phrase. Try again.', 'error');
    else if (failed) toast('Some translations could not be filled. Try again.', 'warning');
    else toast('Translations added');
  }
  const LANG_RULE = 'BestCheckout uses English by default. If a buyer chooses another language and it matches a language here, BestCheckout shows that translation automatically. An empty translation stays in English.';
  function langPageHead(actionHtml) {
    return '<div class="orders-page-head"><div class="flex items-start justify-between" style="gap:16px"><div class="min-w-0 flex-1">' +
      '<h1 class="page-title">Languages</h1>' +
      '<p class="orders-page-subtitle">' + LANG_RULE + '</p></div>' +
      actionHtml + '</div></div>';
  }
  function langPanelTabs(active) {
    const tab = (key, label, count) =>
      '<div class="tab' + (active === key ? ' active' : '') + '" data-lang-tab="' + key + '">' + label +
      '<span class="count-badge">' + count + '</span></div>';
    return '<div class="tabs" style="padding:0 8px" id="lang-tabs">' +
      tab('languages', 'Languages', langList().length) +
      tab('phrases', 'Phrases', langPhrases().length) +
    '</div>';
  }
  function langKeywordBar(fields, state, extraHtml) {
    const opts = fields.map((o) => '<option value="' + o.value + '"' + (o.value === state.kwType ? ' selected' : '') + '>' + o.label + '</option>').join('');
    const label = (fields.find((o) => o.value === state.kwType) || fields[0]).label;
    const tags = state.kwApplied
      ? '<div class="flex gap-2 mt-3" id="filter-tags"><span class="field-pill" data-lang-clear-kw><span>' + label + '</span>: <span class="i18n-skip">' + esc(state.kwApplied) + '</span> <span class="x"></span></span></div>'
      : '';
    return '<div class="card-pad" style="padding-bottom:8px"><div class="filter-bar">' +
      '<div class="flex items-center" style="min-width:428px">' +
        '<select class="filter-select" id="kw-type" style="width:160px;border-top-right-radius:0;border-bottom-right-radius:0">' + opts + '</select>' +
        '<div style="position:relative;flex:1">' +
          '<input class="filter-input" id="kw-input" placeholder="Search" value="' + esc(state.kw) + '" style="width:100%;padding-left:12px;padding-right:52px;border-top-left-radius:0;border-bottom-left-radius:0;margin-left:-1px" />' +
          '<span class="kw-clear" data-lang-kw-clear title="Clear">&times;</span>' +
          '<span class="filter-ico">' + svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', 14) + '</span>' +
        '</div></div>' +
      (extraHtml || '') +
    '</div>' + tags + '</div>';
  }
  function wireLangSearch(state, resetAndRender) {
    const stop = (e) => e.stopPropagation();
    const kwType = root.querySelector('#kw-type');
    const kwInput = root.querySelector('#kw-input');
    if (kwType) kwType.onchange = (e) => {
      stop(e);
      state.kwType = kwType.value;
      if (state.kwApplied) resetAndRender();
    };
    if (kwInput) {
      kwInput.oninput = (e) => { stop(e); state.kw = kwInput.value; };
      const commit = () => {
        const next = (kwInput.value || '').trim();
        state.kw = kwInput.value;
        if (next === state.kwApplied) return;
        state.kwApplied = next;
        resetAndRender();
      };
      kwInput.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); stop(e); commit(); } };
      kwInput.onblur = (e) => { stop(e); commit(); };
    }
    const clear = root.querySelector('[data-lang-kw-clear]');
    if (clear) {
      clear.onmousedown = (e) => e.preventDefault();
      clear.onclick = (e) => { stop(e); state.kw = ''; state.kwApplied = ''; resetAndRender(); };
    }
    const pill = root.querySelector('[data-lang-clear-kw]');
    if (pill) pill.onclick = (e) => { stop(e); state.kw = ''; state.kwApplied = ''; resetAndRender(); };
  }
  function wireLangTabs() {
    root.querySelectorAll('#lang-tabs .tab').forEach((tab) => tab.onclick = () => {
      const key = tab.getAttribute('data-lang-tab');
      location.hash = key === 'phrases' ? '#/settings/languages/phrases' : '#/settings/languages';
    });
  }
  function langSwitch(on, code, locked) {
    return '<label class="set-switch' + (on ? ' on' : '') + '"' + (locked ? ' style="opacity:.55;cursor:default"' : '') +
      ' data-lang-switch="' + esc(code) + '" aria-label="Status"><span class="set-knob"></span></label>';
  }
  function renderLanguages() {
    if (langSub === 'phrases' || langByCode(langSub)) return renderPhraseList(langSub && langSub !== 'phrases' ? langSub : '');
    return renderLanguageList();
  }
  function langPagerBar(total, state, attr) {
    const pages = Math.max(1, Math.ceil(total / state.size) || 1);
    if (state.page > pages) state.page = pages;
    if (state.page < 1) state.page = 1;
    const item = (label, page, opts) => {
      opts = opts || {};
      return '<span class="pg-item' + (opts.active ? ' active' : '') + (opts.disabled ? ' disabled' : '') + '"' +
        (opts.disabled ? '' : ' data-' + attr + '="' + page + '"') + '>' + label + '</span>';
    };
    let nums = '';
    for (let p = 1; p <= pages; p++) nums += item(String(p), p, { active: p === state.page });
    const sizes = [20, 50, 100].map((s) => '<option value="' + s + '"' + (s === state.size ? ' selected' : '') + '>' + s + ' / page</option>').join('');
    return {
      start: (state.page - 1) * state.size,
      html: '<div class="flex items-center justify-between card-pad"><span class="muted" style="font-size:13px">Total ' + total + ' records</span>' +
        '<div class="pg">' + item('‹', state.page - 1, { disabled: state.page <= 1 }) + nums +
        item('›', state.page + 1, { disabled: state.page >= pages }) +
        '<select class="pg-size" data-' + attr + '-size>' + sizes + '</select></div></div>',
    };
  }
  function visibleLanguages() {
    const q = langListQuery.kwApplied.trim().toLowerCase();
    return langList().filter((loc) => {
      if (langListQuery.status === 'on' && !loc.enabled) return false;
      if (langListQuery.status === 'off' && loc.enabled) return false;
      if (!q) return true;
      if (langListQuery.kwType === 'code') return loc.code.toLowerCase().indexOf(q) !== -1;
      return loc.name.toLowerCase().indexOf(q) !== -1;
    });
  }
  function renderLanguageList() {
    if (window.SettingsChrome) window.SettingsChrome.setDirty(false);
    const all = visibleLanguages();
    const bar = langPagerBar(all.length, langListPager, 'lang-page');
    const statusOpts = [
      ['', 'All status'],
      ['on', 'Turned on'],
      ['off', 'Turned off'],
    ].map(([value, label]) => '<option value="' + value + '"' + (langListQuery.status === value ? ' selected' : '') + '>' + label + '</option>').join('');
    const statusFilter = '<select class="filter-select" id="lang-filter-status" data-ui-fit data-ui-match-width aria-label="Status">' + statusOpts + '</select>';
    const filtered = !!(langListQuery.kwApplied || langListQuery.status);
    const rows = all.slice(bar.start, bar.start + langListPager.size).map((loc) => {
      return '<tr>' +
        '<td><span class="lang-name i18n-skip">' + esc(loc.name) + '</span>' +
          (loc.default ? '<span class="pill pill-gray lang-badge"><span class="dot"></span>Default</span>' : '') + '</td>' +
        '<td class="i18n-skip">' + esc(loc.code) + '</td>' +
        '<td>' + langSwitch(loc.enabled, loc.code, loc.default) + '</td>' +
        '<td><div class="lang-actions">' +
          '<button type="button" class="lang-eye icon-tip" data-lang-open="' + esc(loc.code) + '" aria-label="' + (loc.default ? 'View details' : 'View translations') + '">' + I.eye + '</button>' +
        '</div></td></tr>';
    }).join('');
    paint(
      '<style>' + LANG_STYLES + '</style>' +
      langPageHead('') +
      '<div class="panel">' +
        langPanelTabs('languages') +
        langKeywordBar(LANG_LIST_KW, langListQuery, statusFilter) +
        '<div style="overflow-x:auto"><table class="tbl lang-list-tbl"><thead><tr>' +
        '<th>Language</th><th>Language code</th><th>Status</th><th>Actions</th>' +
        '</tr></thead><tbody>' + (rows || '<tr><td colspan="4" class="lang-empty">' + (filtered ? 'No languages match these filters.' : 'No languages yet') + '</td></tr>') +
        '</tbody></table></div>' + bar.html + '</div>'
    );
    wireLangTabs();
    wireLangSearch(langListQuery, () => { langListPager.page = 1; renderLanguageList(); });
    const statusSel = root.querySelector('#lang-filter-status');
    if (statusSel) statusSel.onchange = (e) => {
      e.stopPropagation();
      langListQuery.status = statusSel.value;
      langListPager.page = 1;
      renderLanguageList();
    };
    root.querySelectorAll('[data-lang-open]').forEach((btn) => {
      btn.onclick = () => {
        const code = btn.getAttribute('data-lang-open');
        const loc = langByCode(code);
        if (loc && loc.default) langOpenLanguageNote(code);
        else location.hash = '#/settings/languages/' + encodeURIComponent(code);
      };
    });
    root.querySelectorAll('[data-lang-switch]').forEach((el) => {
      el.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const loc = langByCode(el.getAttribute('data-lang-switch'));
        if (!loc) return;
        if (loc.default) return toast('The default language stays on');
        loc.enabled = !loc.enabled;
        renderLanguageList();
      };
    });
    root.querySelectorAll('[data-lang-page]').forEach((el) => el.onclick = (e) => {
      e.stopPropagation();
      langListPager.page = Number(el.getAttribute('data-lang-page'));
      renderLanguageList();
    });
    const langSize = root.querySelector('[data-lang-page-size]');
    if (langSize) langSize.onchange = (e) => {
      e.stopPropagation();
      langListPager.size = Number(langSize.value) || 20;
      langListPager.page = 1;
      renderLanguageList();
    };
  }
  function langOpenLanguageNote(code) {
    const loc = langByCode(code);
    if (!loc) return;
    const note = loc.default
      ? 'BestCheckout uses English as the default language. If a buyer chooses another language and it matches a language here, BestCheckout shows that translation automatically. An empty translation stays in English.'
      : 'When a buyer chooses this language and it matches, BestCheckout shows its translation automatically. If a translation is empty, the buyer sees English.' +
        (loc.enabled ? '' : ' This language is turned off, so buyers are not matched to it.');
    const ref = modal({
      title: loc.name,
      width: 560,
      okText: 'Close',
      hideCancel: true,
      body: '<style>' + LANG_STYLES + '</style>' +
        block('<div class="ccy-meta"><div><div class="ccy-meta-k">Language name</div><div class="ccy-meta-v i18n-skip">' + esc(loc.name) + '</div></div>' +
          '<div><div class="ccy-meta-k">Language code</div><div class="ccy-meta-v i18n-skip">' + esc(loc.code) + '</div></div></div>') +
        '<p class="muted" style="font-size:13px;line-height:1.6;margin:14px 0 0">' + note + '</p>',
      onOk: (_m, close) => close(),
    });
    if (window.I18N && window.I18N.apply) window.I18N.apply(ref.m);
  }
  function renderPhraseList(presetLang) {
    if (window.SettingsChrome) window.SettingsChrome.setDirty(false);
    const targets = langList().filter((loc) => !loc.default);
    const preset = presetLang && langByCode(presetLang);
    if (preset && !preset.default) {
      if (langPhraseFilter.lang !== preset.code) langPhrasePager.page = 1;
      langPhraseFilter.lang = preset.code;
    }
    if (langPhraseFilter.lang && !targets.some((loc) => loc.code === langPhraseFilter.lang)) langPhraseFilter.lang = '';
    const q = langPhraseFilter.kwApplied.trim().toLowerCase();
    const matched = langPhrases().filter((phrase) => {
      if (!q) return true;
      if (langPhraseFilter.kwType === 'translation') {
        if (!langPhraseFilter.lang) return false;
        return String((phrase.text && phrase.text[langPhraseFilter.lang]) || '').toLowerCase().indexOf(q) !== -1;
      }
      return phrase.source.toLowerCase().indexOf(q) !== -1;
    });
    const bar = langPagerBar(matched.length, langPhrasePager, 'phrase-page');
    const rows = matched.slice(bar.start, bar.start + langPhrasePager.size);
    const selected = langByCode(langPhraseFilter.lang);
    const body = rows.map((phrase) => {
      const translated = selected ? String((phrase.text && phrase.text[selected.code]) || '').trim() : '';
      const translationCell = !selected
        ? '<span class="muted">—</span>'
        : (translated
          ? '<span class="i18n-skip">' + esc(translated) + '</span>'
          : '<span class="muted">Using English</span>');
      return '<tr><td class="i18n-skip">' + esc(phrase.source) + '</td><td>' + translationCell + '</td>' +
        '<td><div class="lang-actions">' +
          '<button type="button" class="lnk" data-phrase-edit="' + esc(phrase.id) + '">Edit</button>' +
        '</div></td></tr>';
    }).join('');
    const langOptions = '<option value="">Select a language</option>' + targets.map((loc) =>
      '<option value="' + esc(loc.code) + '"' + (langPhraseFilter.lang === loc.code ? ' selected' : '') + '>' + esc(loc.name) + '</option>').join('');
    const extraFilters =
      '<select class="filter-select i18n-skip" id="lang-filter-lang" data-ui-fit data-ui-match-width aria-label="Language">' + langOptions + '</select>';
    paint(
      '<style>' + LANG_STYLES + '</style>' +
      langPageHead(
        '<button class="btn btn-primary lang-head-action" type="button" data-phrase-add>Add phrase</button>') +
      '<div class="panel">' +
        langPanelTabs('phrases') +
        langKeywordBar(PHRASE_KW, langPhraseFilter, extraFilters) +
        '<div class="lang-phrase-wrap"><table class="tbl lang-phrase-tbl"><thead><tr><th>English</th><th>Translation</th><th>Actions</th></tr></thead><tbody>' +
        (body || '<tr><td colspan="3" class="lang-empty">No matching phrases</td></tr>') +
      '</tbody></table></div>' + bar.html + '</div>'
    );
    wireLangTabs();
    wireLangSearch(langPhraseFilter, () => { langPhrasePager.page = 1; renderPhraseList(''); });
    const stop = (e) => e.stopPropagation();
    const langSel = root.querySelector('#lang-filter-lang');
    if (langSel) langSel.onchange = (e) => { stop(e); langPhraseFilter.lang = langSel.value; if (langSub && langSub !== 'phrases') location.hash = '#/settings/languages/' + encodeURIComponent(langSel.value); else renderPhraseList(''); };
    const add = root.querySelector('[data-phrase-add]');
    if (add) add.onclick = () => langOpenPhraseModal(null);
    root.querySelectorAll('[data-phrase-edit]').forEach((btn) => { btn.onclick = () => langOpenPhraseModal(btn.getAttribute('data-phrase-edit')); });
    root.querySelectorAll('[data-phrase-page]').forEach((el) => el.onclick = (e) => {
      e.stopPropagation();
      langPhrasePager.page = Number(el.getAttribute('data-phrase-page'));
      renderPhraseList('');
    });
    const phraseSize = root.querySelector('[data-phrase-page-size]');
    if (phraseSize) phraseSize.onchange = (e) => {
      e.stopPropagation();
      langPhrasePager.size = Number(phraseSize.value) || 20;
      langPhrasePager.page = 1;
      renderPhraseList('');
    };
  }
  function langOpenPhraseModal(id) {
    const phrase = id ? langPhrases().find((item) => item.id === id) : null;
    const others = langList().filter((loc) => !loc.default);
    const translations = others.map((loc) => {
      const value = phrase && phrase.text ? (phrase.text[loc.code] || '') : '';
      return '<div class="lang-modal-field"><label class="i18n-skip">' + esc(loc.name) + ' · ' + esc(loc.code) + (loc.enabled ? '' : ' · Off') + '</label>' +
        '<input class="input" data-phrase-tr="' + esc(loc.code) + '" placeholder="Leave empty to use English" value="' + esc(value) + '" /></div>';
    }).join('');
    const ref = modal({
      title: phrase ? 'Edit phrase' : 'Add phrase',
      width: 560,
      body: '<style>' + LANG_STYLES + '</style>' +
        '<div class="lang-modal-field"><div class="lang-en-row"><label class="i18n-skip">English</label>' +
          '<button type="button" class="btn btn-default lang-auto-tr" id="lang-auto-tr" hidden>Auto-translate</button></div>' +
          '<input class="input" id="lang-phrase-source" placeholder="Enter the English phrase" value="' + esc(phrase ? phrase.source : '') + '" />' +
          '<div class="lang-modal-hint">This is the English source. A matched language uses its own translation. An empty translation shows this English text. Keep variables such as {amount} and {{customer_name}}.</div>' +
          '<div class="lang-modal-err" data-err="lang-phrase-source"></div></div>' +
        '<div class="lang-tr-scroll">' + translations + '</div>',
      okText: phrase ? 'Save' : 'Add',
      extraLeft: phrase ? '<button class="btn" style="background:var(--err);color:#fff" data-disc>Delete</button>' : '',
      onExtra: phrase ? (m, close) => langDeletePhrase(phrase.id, close) : undefined,
      onOk: (m, close) => {
        const source = (m.querySelector('#lang-phrase-source').value || '').trim();
        const err = m.querySelector('[data-err="lang-phrase-source"]');
        const input = m.querySelector('#lang-phrase-source');
        if (!source) {
          if (err) err.textContent = 'Enter the English phrase';
          if (input) input.classList.add('err');
          return;
        }
        const text = {};
        m.querySelectorAll('[data-phrase-tr]').forEach((el) => {
          const value = (el.value || '').trim();
          if (value) text[el.getAttribute('data-phrase-tr')] = value;
        });
        if (phrase) {
          phrase.source = source;
          phrase.text = text;
          toast('Phrase saved');
        } else {
          langPhrases().unshift({ id: langNextPhraseId(), source: source, text: text });
          langPhrasePager.page = 1;
          toast('Phrase added');
        }
        close();
        renderPhraseList('');
      },
    });
    const phraseModal = ref.m;
    const sourceInput = phraseModal.querySelector('#lang-phrase-source');
    if (sourceInput) sourceInput.oninput = () => langSyncAutoButton(phraseModal);
    const autoBtn = phraseModal.querySelector('#lang-auto-tr');
    if (autoBtn) autoBtn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); langFillTranslations(phraseModal); };
    langSyncAutoButton(phraseModal);
    if (window.I18N && window.I18N.apply) window.I18N.apply(phraseModal);
  }
  function langDeletePhrase(id, closeEditor) {
    const phrase = langPhrases().find((item) => item.id === id);
    if (!phrase) return;
    confirm({
      title: 'Delete this phrase?',
      okText: 'Delete',
      danger: true,
      content: 'This removes the original phrase and every translation.',
      onOk: () => {
        D.languages.phrases = langPhrases().filter((item) => item.id !== id);
        if (closeEditor) closeEditor();
        toast('Phrase deleted');
        renderPhraseList('');
      },
    });
  }

  const ROUTES = {
    notifications: renderNotifications,
    base: renderShopifyStore,
    subscriptions: renderSubscriptions,
    domains: renderDomains,
    payments: renderPayments,
    currencies: renderCurrency,
    currency: renderCurrency,
    billing: renderBilling,
    integrations: renderIntegrations,
    currency: renderCurrency,
    metafields: renderMetafields,
    'shippable-locations': renderLocations,
    'shipping-rates': renderRates,
    roles: renderRoles,
    staff: renderStaff,
    'ai-mcp': renderAiMcp,
    languages: renderLanguages,
  };

  let curRest = '';
  // settings dirty bar: any edit in the content flips the shell header to "You have unsaved changes"
  function wireDirty() {
    if (!root || root.__dirtyWired) return;
    root.__dirtyWired = true;
    const onEdit = () => {
      if (!window.SettingsChrome) return;
      window.SettingsChrome.setDirty(true, {
        onDiscard: () => {
          if (settingsPageHooks.onDiscard) settingsPageHooks.onDiscard();
          show(curRest);
          if (window.SettingsChrome) window.SettingsChrome.setDirty(false);
        },
        onUpdate: () => {
          if (settingsPageHooks.onUpdate) settingsPageHooks.onUpdate();
          toast('Updated successfully');
          if (window.SettingsChrome) window.SettingsChrome.setDirty(false);
        },
      });
    };
    root.addEventListener('input', onEdit);
    root.addEventListener('change', onEdit);
  }
  function show(rest) {
    removeDnsProviderOverlay();
    settingsPageHooks.onDiscard = null;
    settingsPageHooks.onUpdate = null;
    // Ad data and Klaviyo moved into Integrations; old links land on the new pages.
    const legacy = { 'advertising-analytics': 'integrations', klaviyo: 'integrations/klaviyo' };
    const legacyKey = String(rest || '').split('/').filter(Boolean)[0];
    if (legacy[legacyKey]) {
      history.replaceState(null, '', location.pathname + location.search + '#/settings/' + legacy[legacyKey]);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      return;
    }
    curRest = rest || '';
    const parts = String(rest || '').split('/').filter(Boolean);
    const key = ROUTES[parts[0]] ? parts[0] : 'base';
    const sub = parts[1];
    // reset / seed drill-down sub-states for the active sub-page
    mfResource = (key === 'metafields' && sub) ? decodeURIComponent(sub) : null;
    mfAdding = false;
    rateProfile = (key === 'shipping-rates' && sub != null && sub !== '')
      ? (sub === 'new' ? 'new' : Number(decodeURIComponent(sub))) : null;
    domainStep = (key === 'domains' && sub) ? sub : null;
    const nextNotif = (key === 'notifications' && sub != null && sub !== '') ? decodeURIComponent(sub) : null;
    if (nfBaseline && nextNotif !== nfBaseline.code) nfRevertBaseline();
    notifSub = nextNotif;
    notifEditorMode = key === 'notifications' && notifSub && parts[2] === 'edit' ? 'code' : 'preview';
    langSub = (key === 'languages' && sub) ? decodeURIComponent(sub) : null;
    igSub = key === 'integrations' && sub ? decodeURIComponent(sub) : '';
    ROUTES[key]();
    if (key !== 'subscriptions') wireDirty();
    if (root && root.parentElement) root.parentElement.scrollTop = 0;
  }

  // ===========================================================================
  // page-scoped styles (Settings-only widgets layered on top of theme.css)
  // ===========================================================================
  const STYLES = `
  /* All Settings pages share a focused reading width. Forms retain the
     narrower 860px measure used by the live admin. */
  .set-page { width: 1120px; max-width: 100%; margin: 0 auto; }
  .ccy-scroll { overflow-x: auto; }
  #ccy-kw:placeholder-shown ~ .kw-clear { display: none; }
  .ccy-head { display: flex; flex-direction: column; align-items: stretch; gap: 12px; }
  .ccy-head-main { flex: none; }
  .ccy-note { display: flex; align-items: flex-start; gap: 11px; width: 100%; max-width: none; margin: 0; padding: 14px 16px; background: #eff6ff; border: 1px solid #bcd5ff; border-radius: 11px; font-size: 13px; line-height: 1.5; color: #295894; }
  .ccy-note-mark { width: 20px; height: 20px; display: grid; place-items: center; border: 1px solid #80a9e8; border-radius: 50%; font-size: 12px; font-weight: 750; flex: none; color: #295894; }
  .ccy-note-body { min-width: 0; flex: 1; }
  .ccy-note-rule { color: #204b84; }
  .ccy-note-rule + .ccy-note-rule { margin-top: 8px; padding-top: 8px; border-top: 1px solid #d3e4ff; }
  .ccy-note-sub { margin-top: 4px; padding-left: 22px; text-indent: -22px; color: #426b9d; }
  .ccy-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .ccy-meta-k { font-size: 12px; color: var(--ink-muted); }
  .ccy-meta-v { margin-top: 4px; font-size: 14px; font-weight: 600; color: var(--ink); }
  .ccy-sec { border: 1px solid var(--hair); border-radius: 10px; padding: 12px 14px; margin-top: 12px; }
  .ccy-sec-title { font-size: 14px; margin-bottom: 10px; }
  .ccy-sec .set-radio2 { display: grid; grid-template-columns: 16px 1fr; column-gap: 8px; align-items: center; }
  .ccy-rate-copy { min-width: 0; display: block; }
  .ccy-rate-line { grid-column: 2; display: flex; align-items: center; gap: 8px; margin-top: 8px; }
  .ccy-rate-line .input { width: 120px; height: 32px; border-top-right-radius: 0; border-bottom-right-radius: 0; }
  .ccy-line { width: 100%; min-height: 32px; }
  .ccy-num { width: 88px; height: 32px; margin-left: 4px; }
  .ccy-decimals { display: flex; gap: 8px; }
  .ccy-decimals .set-radio { height: 32px; min-width: 72px; justify-content: center; padding: 0 14px; border: 1px solid var(--hair); border-radius: 8px; background: #fff; }
  .ccy-decimals .set-radio.on { border-color: var(--brand); background: #e6f0ff; color: var(--ink); }
  .ccy-decimals .proc-radio { display: none; }
  .set-page.set-narrow { width: 960px; }
  .domain-change-action { flex: 0 0 auto; min-width: 168px; justify-content: center; white-space: nowrap; }

  /* switch */
  .set-switch { display: inline-flex; align-items: center; width: 40px; height: 22px; border-radius: 9999px; background: var(--ctl); cursor: pointer; transition: background .15s; flex: none; padding: 2px; }
  .set-switch.on { background: var(--brand); }
  .set-knob { width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: transform .15s; box-shadow: 0 1px 2px rgb(0 0 0 / 20%); }
  .set-switch.on .set-knob { transform: translateX(18px); }

  /* upload tile */
  .up-tile { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; width: 104px; height: 104px; border: 1px dashed var(--ctl); border-radius: 8px; background: var(--panel); color: var(--ink-muted); cursor: pointer; }
  .up-tile:hover { border-color: var(--brand); color: var(--brand); }
  .up-plus { display: inline-flex; }
  .up-add { font-size: 11.5px; }
  .up-tile.filled { border-style: solid; background: #fff; position: relative; color: var(--ink-body); }
  .up-ico { color: var(--brand); }
  .up-name { font-size: 10.5px; max-width: 88px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .up-x { position: absolute; top: 4px; right: 4px; width: 20px; height: 20px; border-radius: 6px; border: none; background: rgba(0,0,0,.45); color: #fff; display: grid; place-items: center; cursor: pointer; }

  /* input addon (suffix/prefix) */
  .set-addon { display: inline-flex; align-items: stretch; }
  .set-addon .input { border-radius: var(--radius); }
  .set-addon-suffix, .set-addon-prefix { display: inline-flex; align-items: center; padding: 0 12px; border: 1px solid var(--ctl); background: var(--panel); font-size: 13px; color: var(--ink-body); }
  .set-addon-suffix { border-left: none; border-top-right-radius: var(--radius); border-bottom-right-radius: var(--radius); }
  .ccy-rate-line .set-addon .input { width: 120px; height: 32px; border-radius: var(--radius) 0 0 var(--radius); border-right: 0; -moz-appearance: textfield; appearance: textfield; }
  .ccy-rate-line .set-addon .input::-webkit-outer-spin-button,
  .ccy-rate-line .set-addon .input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; display: none; }
  .ccy-rate-line .set-addon-suffix { height: 32px; box-sizing: border-box; margin-left: 0; border-left: 1px solid var(--ctl); border-radius: 0 var(--radius) var(--radius) 0; background: #fff; }
  .ccy-rate-line .set-addon:focus-within .input { border-color: var(--brand); }
  .ccy-rate-line .set-addon:focus-within .set-addon-suffix { border-left-color: var(--brand); }
  .ccy-rate-line .input:disabled + .set-addon-suffix { background: #f3f4f6; }
  .set-addon-prefix { border-right: none; border-top-left-radius: var(--radius); border-bottom-left-radius: var(--radius); }

  .set-range { flex: 1; accent-color: var(--brand); height: 4px; }

  /* note / banner box — borderless grey (mirrors reference rounded-md bg-[#f7f8fa]) */
  .set-note { background: #f7f8fb; border-radius: 8px; padding: 16px; }

  /* multi-select tag box (Add font modal — Ant Select mode=multiple look) */
  .ms-box { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; min-height: 36px; padding: 4px 8px; border: 1px solid var(--ctl); border-radius: 8px; background: #fff; cursor: text; }
  .ms-box:focus-within { border-color: var(--brand); }
  .ms-tag { display: inline-flex; align-items: center; gap: 6px; background: #f0f1f3; border-radius: 4px; padding: 2px 6px 2px 8px; font-size: 13px; color: var(--ink); }
  .ms-x { display: inline-flex; align-items: center; justify-content: center; cursor: pointer; color: var(--ink-muted); font-size: 14px; line-height: 1; }
  .ms-x:hover { color: var(--ink); }
  .ms-input { flex: 1; min-width: 60px; border: none; outline: none; background: transparent; font-size: 13px; height: 26px; color: var(--ink); }

  /* payments — processor logo + soft icon box (mirrors render.tsx + global .b-c) */
  .prov-block { margin-bottom: 24px; }
  .prov-block:last-child { margin-bottom: 0; }
  .prov-logo { display: flex; align-items: center; margin-bottom: 16px; }
  .prov-logo img { display: block; width: auto; object-fit: contain; }

  .pay-bc { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #f7f8fb; border-radius: 8px 8px 0 0; padding: 16px; }
  .pay-icons { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 12px; }
  .pay-ico { height: 24px; width: auto; object-fit: contain; display: block; }
  .proc-radio { width: 16px; height: 16px; border-radius: 50%; border: 1.5px solid var(--ctl); display: inline-grid; place-items: center; flex: none; }
  .set-radio.on .proc-radio, .set-radio2.on .proc-radio { border-color: var(--brand); }
  .proc-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--brand); }
  .set-radio { display: inline-flex; align-items: center; gap: 8px; font-size: 13.5px; color: var(--ink-body); cursor: pointer; }
  .set-radio2 { display: flex; align-items: flex-start; gap: 8px; font-size: 13.5px; color: var(--ink-body); cursor: pointer; padding: 8px 10px; border: 1px solid var(--hair); border-radius: 8px; }
  .set-radio2.on { border-color: var(--brand); background: #e6f0ff; }

  /* currency flag chip */
  .ccy-flag { display: inline-grid; place-items: center; width: 22px; height: 16px; border-radius: 3px; background: var(--panel); border: 1px solid var(--hair); font-size: 9px; font-weight: 700; color: var(--ink-muted); letter-spacing: -.02em; }

  /* metafields */
  .mf-res { display: flex; align-items: center; gap: 12px; width: 100%; padding: 14px 14px; border: 1px solid var(--hair); border-radius: 10px; background: var(--panel); cursor: pointer; }
  .mf-res:hover { background: #f1f3f8; }
  .mf-res-ico { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 8px; background: #fff; border: 1px solid var(--hair); color: var(--ink-muted); flex: none; font-size: 11px; font-weight: 600; }
  .mf-grip { cursor: move; color: var(--ink-muted); display: inline-flex; }
  .mf-type-ico { display: inline-grid; place-items: center; width: 24px; height: 24px; border-radius: 5px; border: 1px solid var(--hair); color: var(--ink-muted); flex: none; }
  .mf-blank-ico { display: grid; place-items: center; width: 72px; height: 72px; border-radius: 50%; background: #e6f0ff; color: var(--brand); }

  /* icon button (table row actions / dropdown trigger) */
  .set-icon-btn { display: inline-grid; place-items: center; width: 30px; height: 30px; border-radius: 7px; border: none; background: transparent; color: var(--ink-muted); cursor: pointer; }
  .set-icon-btn:hover { background: var(--panel); color: var(--ink); }
  .set-icon-btn.danger:hover { color: var(--err); }

  /* shippable locations table */
  .loc-table tbody tr { cursor: default; }
  .loc-caret { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; padding: 0; border: none; background: transparent; cursor: pointer; color: var(--ink-muted); transition: transform .15s; flex: none; }
  .loc-caret.open { transform: rotate(90deg); }

  /* dropdown row menu */
  .row-menu { position: absolute; z-index: 95; min-width: 120px; background: #fff; border: 1px solid var(--hair); border-radius: 8px; box-shadow: var(--float-shadow); padding: 4px; }
  .row-menu-item { display: block; width: 100%; text-align: left; padding: 7px 10px; border: none; background: transparent; font-size: 13px; color: var(--ink-body); border-radius: 6px; cursor: pointer; }
  .row-menu-item:hover { background: var(--panel); }
  .row-menu-item.danger { color: var(--err); }

  /* shipping rates */
  .rate-row { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; border: 1px solid var(--hair); border-radius: 10px; background: var(--panel); cursor: pointer; }
  .rate-row:hover { background: #f1f3f8; }
  .rate-ico { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 8px; background: #fff; border: 1px solid var(--hair); color: var(--ink-muted); flex: none; }
  .zone-block { border: 1px solid var(--hair); border-radius: 12px; padding: 14px 16px; }
  .zone-ico { display: inline-grid; place-items: center; width: 28px; height: 28px; border-radius: 7px; background: #e6f0ff; color: var(--brand); flex: none; }
  .rate-list { border: 1px solid var(--hair); border-radius: 8px; overflow: hidden; }
  .rate-item { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; background: #fff; border-bottom: 1px solid var(--hair); }
  .rate-item:last-child { border-bottom: none; }
  .rate-empty { border: 1px solid var(--hair); border-radius: 8px; background: var(--panel); padding: 16px; text-align: center; }
  .rate-free { display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 6px; background: var(--ok-bg); color: #00684a; font-size: 12px; font-weight: 600; }
  .rate-price { display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 6px; background: #e6f0ff; color: #0058c4; font-size: 12px; font-weight: 600; }
  .prod-thumb { display: inline-grid; place-items: center; width: 36px; height: 36px; border-radius: 6px; background: var(--panel); border: 1px solid var(--hair); color: var(--ink-muted); font-size: 10px; flex: none; }

  /* checkout preview (rate modal) */
  .checkout-preview { background: var(--panel); border-radius: 8px; padding: 14px; }
  .checkout-preview-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; background: #fff; border: 1px solid var(--hair); border-radius: 8px; padding: 10px 14px; }

  /* zone region picker */
  .zone-region-pick { max-height: 220px; overflow: auto; border: 1px solid var(--hair); border-radius: 8px; padding: 8px 12px; }

  /* preview modal frame */
  .preview-frame { display: grid; place-items: center; border: 1px solid var(--hair); border-radius: 10px; background: var(--panel); }

  /* Klaviyo */
  .kv-card { background: #fff; border: 1px solid var(--hair); border-radius: 12px; padding: 16px 18px; margin-bottom: 14px; }
  table td.kv-empty { padding: 36px 16px; text-align: center; color: var(--ink-muted); font-size: 13px; }
  .kv-split { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
  .kv-source { min-width: 0; padding: 14px 16px; border: 1px solid var(--hair); border-radius: 10px; background: #fbfcfd; }
  .kv-source h3 { margin: 0; font-size: 14px; font-weight: 650; color: var(--ink); }
  .kv-line { padding: 8px 0; border-top: 1px solid var(--hair); }
  .kv-line.kv-ctrl { display: flex; align-items: flex-start; gap: 10px; }
  .kv-line.kv-ctrl .kv-main { flex: 1; min-width: 0; }
  .kv-line.kv-ctrl.off { opacity: 0.55; }
  .kv-line.kv-ctrl .btn { flex: none; height: 30px; margin-top: 1px; }
  .kv-line .kv-name { font-size: 13px; }
  .kv-line .kv-metric { display: inline; margin-left: 8px; }
  @media (max-width: 860px) { .kv-split { grid-template-columns: 1fr; } }
  .kv-head { display: flex; align-items: center; gap: 14px; }
  .kv-head > div:nth-child(2) { flex: 1; min-width: 0; }
  .kv-head h2 { margin: 0; font-size: 16px; font-weight: 600; color: var(--ink); }
  .kv-account { margin: 12px 0 0; color: var(--ink-muted); font-size: 13px; line-height: 1.5; }
  .kv-send:disabled { cursor: not-allowed; opacity: .5; }
  .kv-head p { margin: 4px 0 0; color: var(--ink-body); font-size: 13px; line-height: 1.5; }
  .kv-aside { color: var(--ink-muted) !important; }
  .kv-mark { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 10px; background: #1a1a1a; flex: none; }
  .kv-mark svg { display: block; }
  .kv-actions { margin-left: auto; display: flex; align-items: center; gap: 8px; flex: none; }
  .kv-send { display: inline-flex; align-items: center; gap: 8px; border: 0; background: transparent; padding: 0; font: inherit; font-size: 13px; font-weight: 500; color: var(--ink); cursor: pointer; }
  .kv-group { margin: 16px 0 8px; font-size: 13px; font-weight: 600; color: var(--ink); }
  .kv-row { display: flex; align-items: center; gap: 14px; padding: 14px 16px; border: 1px solid var(--hair); border-radius: 10px; background: #fff; margin-bottom: 8px; }
  .kv-row.off { background: var(--panel); }
  .kv-main { flex: 1; min-width: 0; }
  .kv-name { font-size: 14px; font-weight: 600; color: var(--ink); }
  .kv-metric { margin-top: 2px; font-size: 12.5px; font-weight: 600; color: var(--brand); }
  .kv-when { margin-top: 4px; font-size: 12.5px; color: var(--ink-muted); line-height: 1.45; }
  .kv-props { margin-top: 6px; font-size: 12px; line-height: 1.45; color: #5a6473; }
  .kv-note { margin-bottom: 12px; padding: 10px 12px; border-radius: 8px; background: #f7f8fb; color: var(--ink-body); font-size: 12.5px; line-height: 1.5; }
  .kv-oauth-back { position: fixed; inset: 0; z-index: 80; display: flex; flex-direction: column; background: #f4f5f7; }
  .kv-oauth-frame { display: flex; flex-direction: column; width: 100%; height: 100%; min-height: 0; }
  .kv-oauth-url { height: 40px; display: flex; align-items: center; padding: 0 16px; background: #e8eaed; border-bottom: 1px solid #d0d5dd; color: #3c4257; font-size: 13px; }
  .kv-oauth { flex: 1; min-height: 0; overflow: auto; background: #f4f5f7; }
  .kv-oauth-bar { height: 52px; display: flex; align-items: center; padding: 0 18px; background: #1d1e20; }
  .kv-oauth-word { color: #fff; font-size: 22px; font-weight: 700; letter-spacing: -.03em; }
  .kv-oauth-page { padding: 28px 24px 32px; }
  .kv-oauth-card { max-width: 520px; margin: 0 auto; padding: 22px 22px 16px; background: #fff; border-radius: 8px; box-shadow: 0 1px 2px rgba(16, 24, 40, .06), 0 0 0 1px rgba(16, 24, 40, .05); }
  .kv-oauth-title { font-size: 15px; font-weight: 650; color: #1a1a1a; }
  .kv-oauth-brands { display: flex; align-items: center; justify-content: center; gap: 16px; margin: 18px 0 16px; }
  .kv-oauth-app, .kv-oauth-flag { width: 44px; height: 44px; border-radius: 8px; display: grid; place-items: center; }
  .kv-oauth-app { background: #f3f4f6; border: 1px solid #e5e7eb; font-weight: 700; color: #111; }
  .kv-oauth-flag { background: #111; }
  .kv-oauth-account { display: flex; align-items: center; justify-content: space-between; gap: 12px; border: 1px solid #e6e8ec; border-radius: 8px; padding: 10px 12px; }
  .kv-oauth-acct { font-size: 14px; font-weight: 650; color: #1a1a1a; }
  .kv-oauth-current { margin-top: 2px; font-size: 12px; color: #6b7280; }
  .kv-oauth-switch { height: 32px; padding: 0 12px; border: 1px solid #d0d5dd; border-radius: 6px; background: #fff; font: inherit; font-size: 13px; color: #1a1a1a; }
  .kv-oauth-perm-h { margin: 18px 0 8px; font-size: 14px; font-weight: 650; color: #1a1a1a; }
  .kv-oauth-perms > div { display: grid; grid-template-columns: 108px 1fr; gap: 12px; padding: 10px 0; border-top: 1px solid #eceef2; font-size: 13px; line-height: 1.4; color: #3c4257; }
  .kv-oauth-perms > div span:first-child { color: #1a1a1a; font-weight: 650; }
  .kv-oauth-fine { margin: 14px 0 0; font-size: 12.5px; line-height: 1.45; color: #6b7280; }
  .kv-oauth-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
  .kv-oauth-deny, .kv-oauth-allow { height: 34px; padding: 0 16px; border-radius: 6px; font: inherit; font-size: 14px; font-weight: 650; cursor: pointer; }
  .kv-oauth-deny { background: #fff; border: 1px solid #d0d5dd; color: #1a1a1a; }
  .kv-oauth-allow { background: #1a1a1a; border: 1px solid #1a1a1a; color: #fff; }
  .kv-steps { margin: 10px 0 0; padding-left: 18px; color: var(--ink-body); font-size: 13px; line-height: 1.55; }
  .kv-steps li { margin: 6px 0; }
  .kv-log-card { padding: 0; overflow: hidden; }
  .kv-log-head { display: flex; align-items: center; gap: 10px; padding: 13px 16px; border-bottom: 1px solid var(--hair); background: #f5f7fb; }
  .kv-log-head .kv-name { margin: 0; }
  .kv-log-ico { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 8px; background: #eef3ff; color: var(--brand); flex: none; }
  .kv-log-ico svg { display: block; }
  .kv-log { width: 100%; border-collapse: collapse; font-size: 13.5px; }
  .kv-log th { text-align: left; font-weight: 600; font-size: 13.5px; color: var(--ink); background: #fafbfc; padding: 12px 16px; border-bottom: 1px solid var(--hair); white-space: nowrap; }
  .kv-log td { padding: 12px 16px; border-bottom: 1px solid var(--hair); vertical-align: middle; }
  .kv-log tbody tr:last-child td { border-bottom: 0; }
  .kv-log-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px; border-top: 1px solid var(--hair); }
  .kv-row > .btn { flex: none; }
  .sp-field { margin-bottom: 14px; }
  .sp-err { margin-top: 6px; color: var(--err); font-size: 13px; }
  .sp-err:empty { display: none; }
  `;

  // ---- SPA registration (the shell drives render + renders the sidebar) ----
  window.VIEWS = window.VIEWS || {};
  window.VIEWS.settings = { render: function (el, rest) { root = el; show(rest || 'base'); } };
})();
