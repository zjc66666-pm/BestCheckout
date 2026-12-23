/* Custom pixel event reference, ported from the live Help Center
   (www.bestcheckout.com/help/settings/event-reference). Keep the wording identical to the live
   source: texts pass through t() and are translated by HELP_*_PIXELS in each locale file.
   Event IDs, property names, types and sample values are never translated. */
(function () {
  'use strict';

  var LOCATION = {origin:'https://checkout.example.com',host:'checkout.example.com',hostname:'checkout.example.com',port:'',protocol:'https:',pathname:'/checkout',href:'https://checkout.example.com/checkout',search:'',hash:''};
  var CONTEXT = {
    document:{characterSet:'UTF-8',location:LOCATION,referrer:'https://example.com/',title:'Example checkout'},
    navigator:{cookieEnabled:true,language:'zh-CN',languages:['zh-CN','zh'],userAgent:'Mozilla/5.0 (Example Browser)'},
    window:{location:LOCATION,origin:LOCATION.origin,innerHeight:1207,innerWidth:1057,outerHeight:1350,outerWidth:1720,pageXOffset:0,pageYOffset:0,screen:{height:1440,width:3440},screenX:-3440,screenY:-689,scrollX:0,scrollY:0}
  };
  var ADDRESS = {address1:'123 Example Street',address2:null,city:'San Francisco',zip:'94105',province:'California',provinceCode:null,country:'United States',countryCode:null,firstName:'Alex',lastName:'Example',phone:'+14155550123'};
  function money(amount) { return {amount:amount,currencyCode:'USD'}; }
  function lineItem(extra) {
    var title = extra ? 'Travel pouch' : 'Running shoes';
    var price = money(extra ? 19 : 170);
    return {id:extra ? '2002' : '2001',title:title,quantity:1,properties:[],finalLinePrice:price,discountAllocations:[],sellingPlanAllocation:null,
      variant:{id:extra ? '43729077010454' : '43729076912150',sku:null,title:extra ? 'Blue' : '6',untranslatedTitle:null,price:price,image:{src:extra ? 'https://example.com/pouch.png' : 'https://example.com/shoes.png'},
        product:{id:extra ? '7982905131030' : '7982905098262',title:title,vendor:null,type:null,untranslatedTitle:null,url:null}},
      contentId:extra ? '102-blue' : '101-6',lineComponents:[]};
  }
  var LINE_ITEM = lineItem(false);
  var DELIVERY_OPTION = {title:'Standard',description:null,handle:null,type:'shipping',targetLineItems:[],cost:money(0),costAfterDiscounts:money(0)};
  function envelope(name) {
    return {id:'64b74010-9cbe-40fd-ac3e-8ab88001be51',seq:2,timestamp:'2026-12-16T08:00:12.819Z',type:'standard',clientId:null,context:CONTEXT,name:name};
  }
  function checkoutFor(id, stage) {
    var purchase = id === 'purchase';
    var offer = id.indexOf('post_purchase_offer_') === 0;
    var additional = purchase && (stage === 'upsell' || stage === 'downsell');
    var begin = id === 'begin_checkout';
    var hasAddress = !begin && id !== 'checkout_contact_info';
    var total = money(additional ? 19 : 170);
    var ordered = purchase || offer;
    return {attributes:[],buyerAcceptsEmailMarketing:null,buyerAcceptsSmsMarketing:null,token:null,email:begin ? null : 'buyer@example.com',phone:null,smsMarketingPhone:null,
      billingAddress:hasAddress ? ADDRESS : null,shippingAddress:hasAddress ? ADDRESS : null,currencyCode:'USD',lineItems:[additional ? lineItem(true) : LINE_ITEM],
      delivery:{selectedDeliveryOptions:hasAddress ? [DELIVERY_OPTION] : []},discountApplications:[],discountsAmount:money(0),shippingLine:hasAddress ? {price:money(0)} : null,
      subtotalPrice:total,totalPrice:total,totalTax:money(0),localization:{country:{isoCode:'US'},language:{isoCode:null},market:{id:null,handle:null}},
      order:{id:ordered ? (additional ? '90002' : '90001') : null,customer:{id:null,isFirstOrder:null}},
      transactions:ordered ? [{amount:total,gateway:'example',paymentMethod:{name:'Card',type:'creditCard'}}] : []};
  }

  var EVENTS = [
    {id:'begin_checkout',title:'Checkout started',description:'The buyer successfully opens checkout.',note:'Once per checkout session. The event does not fire if checkout fails to open.'},
    {id:'checkout_contact_info',title:'Contact information',description:'Contact information is validated and saved.',note:'Typing or failing validation does not count. has_email only indicates whether an email address was provided.'},
    {id:'add_shipping_info',title:'Shipping information',description:'A shipping method is saved successfully.',note:'Entering an address alone does not select a shipping method.'},
    {id:'add_payment_info',title:'Payment information',description:'A payment method is saved successfully.',note:'This does not confirm payment. Use purchase for completed sales.'},
    {id:'post_purchase_offer_view',title:'Offer displayed',description:'A post-purchase offer is rendered and visible.',note:'Preloading is not a view. The quoted amount is not revenue.'},
    {id:'post_purchase_offer_accept',title:'Offer accepted',description:'The buyer accepts the offer and the request to add the purchase succeeds.',note:'Acceptance does not confirm payment. A failed payment is not a sale.'},
    {id:'post_purchase_offer_decline',title:'Offer declined',description:'The buyer declines and proceeds or completes the offer flow.',note:'Closing a page is not a decline. Do not subtract the offer value from revenue.'},
    {id:'purchase',title:'Purchase completed',description:'Payment succeeds and an order number is available, including post-purchase sales.',note:'Deduplicate each sale by its own event_id. Acceptance is not payment. The amount for an additional purchase excludes the original order total.'}
  ];
  var REFS = [['common','Common properties'],['items','Item object'],['enums','Enumerations'],['dedup','Deduplication']];
  var STAGES = [['all','All purchases'],['checkout','Initial purchase'],['upsell','Upsell purchase'],['downsell','Downsell purchase']];
  var STAGE_LABEL = {all:'All purchases',checkout:'Initial purchase',upsell:'Upsell purchase',downsell:'Downsell purchase'};
  var ENUMS = {
    checkout_type:{standard:'Standard checkout',express:'Express checkout'},
    purchase_stage:{checkout:STAGE_LABEL.checkout,upsell:STAGE_LABEL.upsell,downsell:STAGE_LABEL.downsell},
    post_purchase_offer_type:{upsell:'Upsell offer',downsell:'Downsell offer'},
    post_purchase_offer_action:{accept:'Accept offer',decline:'Decline offer'}
  };

  function eventData(id, stage) {
    var checkout = checkoutFor(id, stage);
    var value = checkout.totalPrice.amount;
    var additional = stage === 'upsell' || stage === 'downsell';
    switch (id) {
      case 'begin_checkout': return {checkout:checkout,value:value,coupon:'',checkout_type:'standard'};
      case 'checkout_contact_info': return {checkout:checkout,value:value,has_email:true};
      case 'add_shipping_info': return {checkout:checkout,value:value,shipping_tier:'Standard'};
      case 'add_payment_info': return {checkout:checkout,value:value,payment_type:'stripe_card'};
      case 'purchase': return {checkout:checkout,value:value,event_id:additional ? 'BC1002' : 'BC1001',purchase_stage:stage === 'all' ? 'checkout' : stage,parent_order_no:additional ? 'BC1001' : ''};
      default:
        var data = {checkout:checkout,post_purchase_offer_id:'offer_15',post_purchase_offer_type:'upsell',parent_order_no:'BC1001',value:19};
        if (id !== 'post_purchase_offer_view') data.post_purchase_offer_action = id === 'post_purchase_offer_accept' ? 'accept' : 'decline';
        return data;
    }
  }
  function fullEvent(id, stage) {
    var event = envelope(id);
    event.data = eventData(id, stage);
    return event;
  }
  function subscribeCode(id, stage) {
    var filter = id !== 'purchase' || stage === 'all' ? '' : '\n  if (data.purchase_stage !== "' + stage + '") return;';
    var fields = Object.keys(eventData(id, stage)).filter(function (key) { return key !== 'checkout'; }).map(function (key) { return '    ' + key + ': data.' + key; });
    if (id.indexOf('post_purchase_') !== 0) fields.push('    productIds: checkout?.lineItems?.map(item => item.variant?.product?.id) ?? []');
    return 'analytics.subscribe("' + id + '", (event) => {\n  const data = event.data || {};' + filter + '\n  const checkout = data.checkout;\n  console.log(event.name, {\n    currencyCode: checkout?.currencyCode,\n' + fields.join(',\n') + '\n  });\n});';
  }

  var TYPES = {type:"'standard'",'product.type':'string | null','selectedDeliveryOptions.type':'string','paymentMethod.type':'string','lineItems.title':'string | null','selectedDeliveryOptions.title':'string | null','variant.title':'string | null','localization.country':'Country','localization.language':'Language','checkout.currencyCode':'string | null',price:'MoneyV2','transactions.amount':'MoneyV2',clientId:'string | null',context:'Context',document:'WebPixelsDocument',location:'Location',navigator:'WebPixelsNavigator',window:'WebPixelsWindow',languages:'string[]',screen:'Screen',checkout:'Checkout',attributes:'Attribute[]',buyerAcceptsEmailMarketing:'boolean | null',buyerAcceptsSmsMarketing:'boolean | null',billingAddress:'MailingAddress | null',shippingAddress:'MailingAddress | null',lineItems:'CheckoutLineItem[]',properties:'Property[]',finalLinePrice:'MoneyV2',discountAllocations:'DiscountAllocation[]',sellingPlanAllocation:'SellingPlanAllocation | null',variant:'ProductVariant | null',image:'Image | null',product:'Product',lineComponents:'CheckoutLineItemComponent[]',delivery:'Delivery | null',selectedDeliveryOptions:'DeliveryOption[]',targetLineItems:'string[]',cost:'MoneyV2 | null',costAfterDiscounts:'MoneyV2 | null',discountApplications:'DiscountApplication[]',discountsAmount:'MoneyV2 | null',shippingLine:'ShippingRate | null',subtotalPrice:'MoneyV2 | null',totalPrice:'MoneyV2 | null',totalTax:'MoneyV2',localization:'Localization',market:'Market',order:'Order | null',customer:'OrderCustomer | null',isFirstOrder:'boolean | null',transactions:'Transaction[]',paymentMethod:'TransactionPaymentMethod'};
  var DESCRIPTIONS = {name:'Event name matching the subscription ID.',timestamp:'Time of occurrence, shown in ISO 8601.',currencyCode:'Transaction currency.',coupon:'Applied discount code, empty when not applied.',checkout_type:'Checkout method.',has_email:'Whether an email was provided, not the address.',shipping_tier:'Selected shipping method.',payment_type:'Payment method code.',post_purchase_offer_id:'Unique offer identifier.',post_purchase_offer_type:'Post-purchase offer type.',post_purchase_offer_action:'Buyer decision for this offer.',parent_order_no:'Original order number, empty for the initial purchase.',event_id:'Order number of this sale.',purchase_stage:'Stage of this sale.',price:'Unit price',quantity:'Quantity in this line','shippingLine.price':'Shipping charge.',id:'Event ID, not an order number.',seq:'Event sequence number.',type:'Event category.',clientId:'Client identifier, if available.',context:'Browser snapshot when the event fired.',checkout:'Checkout snapshot. Fields may be null or unavailable depending on the step.',lineItems:'Checkout line items.',contentId:'BestCheckout content identifier.',finalLinePrice:'Line total after discounts.',amount:'Amount in the specified currency.',totalPrice:'Checkout total.',totalTax:'Total tax.',subtotalPrice:'Subtotal.',discountsAmount:'Total discounts.',selectedDeliveryOptions:'Selected delivery options.',cost:'Delivery cost before discounts.',costAfterDiscounts:'Delivery cost after discounts.',shippingLine:'Shipping charge.',shippingAddress:'Shipping address.',billingAddress:'Billing address.',order:'Order details, if available.',transactions:'Payment transactions.',variant:'Product variant.','lineItems.id':'Line item ID.','product.id':'Shopify product ID.','variant.id':'Shopify variant ID.','order.id':'Order identifier.','customer.id':'Customer identifier.','market.id':'Market identifier.'};
  var NULLABLE_STRINGS = ['email','phone','token','smsMarketingPhone','isoCode','src','handle','url','vendor','sku','untranslatedTitle','description'];
  function has(object, key) { return Object.prototype.hasOwnProperty.call(object, key); }
  function describe(parent, key, value, eventId) {
    var path = parent ? parent + '.' + key : key;
    var nullableString = /Address$/.test(parent) || (parent && key === 'id') || NULLABLE_STRINGS.indexOf(key) >= 0;
    var type = has(TYPES, path) ? TYPES[path] : has(TYPES, key) ? TYPES[key] : (nullableString || value === null ? 'string | null' : (Array.isArray(value) ? 'object' : typeof value));
    var description = parent && (['id','type','name'].indexOf(key) >= 0 || path === 'transactions.amount') ? DESCRIPTIONS[path] : (has(DESCRIPTIONS, path) ? DESCRIPTIONS[path] : DESCRIPTIONS[key]);
    if (key === 'value') description = eventId === 'purchase' ? 'Amount paid for this transaction.' : (eventId && eventId.indexOf('post_purchase_') === 0 ? 'Quoted offer value, not a payment.' : 'Amount at this checkout step, not a confirmed payment.');
    if (key === 'checkout' && eventId && eventId.indexOf('post_purchase_') === 0) description = 'In this example, checkout describes the original order. The offer price is data.value.';
    return {type:type, description:description};
  }

  function esc(value) { return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* Live help translations may carry <b>, <strong>, <em>, <code> and <br>; keep those, escape the rest. */
  function rich(text) {
    return esc(text).replace(/&lt;(\/?)(b|strong|em|code)&gt;/gi, '<$1$2>').replace(/&lt;br\s*\/?&gt;/gi, '<br>');
  }
  function props(data, t, eventId, parent) {
    return Object.keys(data).map(function (key) {
      var value = data[key];
      var info = describe(parent || '', key, value, eventId);
      var head = '<code>' + esc(key) + '</code><small>· ' + esc(info.type) + '</small>';
      var first = Array.isArray(value) ? value[0] : value;
      var nested = typeof first === 'object' && first !== null;
      var choices = ENUMS[key];
      var body = (info.description ? '<p>' + rich(t(info.description)) + '</p>' : '') +
        (!nested ? '<span class="evref-sample">' + esc(t('Example')) + ': ' + esc(JSON.stringify(value)) + '</span>' : '');
      if (!nested && !choices) return '<div class="evref-prop">' + head + body + '</div>';
      var enumRows = choices ? Object.keys(choices).filter(function (choice) { return !eventId || key !== 'post_purchase_offer_action' || choice === value; })
        .map(function (choice) { return '<p><code>' + esc(choice) + '</code> · ' + rich(t(choices[choice])) + '</p>'; }).join('') : '';
      return '<details class="evref-prop"><summary>' + head + '</summary>' + body +
        (nested ? '<div class="evref-children">' + props(first, t, eventId, key) + '</div>' : '') + enumRows + '</details>';
    }).join('');
  }
  function highlight(code) {
    return code.split('\n').map(function (line, index) {
      var parts = line.split(/("[^"]*"|\b(?:const|return|if|true|false|null|\d+(?:\.\d+)?)\b)/g);
      return '<span><i aria-hidden="true">' + (index + 1) + '</i>' + parts.map(function (part, i) {
        if (i % 2 === 0) return esc(part);
        return part.charAt(0) === '"' ? '<em>' + esc(part) + '</em>' : '<b>' + esc(part) + '</b>';
      }).join('') + '\n</span>';
    }).join('');
  }
  function findEvent(id) { for (var i = 0; i < EVENTS.length; i++) if (EVENTS[i].id === id) return EVENTS[i]; return null; }
  function pascal(id) { return id.split('_').map(function (part) { return part.charAt(0).toUpperCase() + part.slice(1); }).join(''); }

  function overviewHtml(t, href) {
    return '<h1>' + esc(t('Standard events')) + '</h1><p>' + rich(t('Choose an event for its trigger, properties and subscription example. For sales tracking alone, subscribe to purchase.')) + '</p>' +
      '<div class="evref-cards">' + EVENTS.map(function (event) {
        return '<a class="evref-card" href="' + href(event.id) + '"><b>' + esc(t(event.title)) + '</b><code>' + event.id + '</code><p>' + rich(t(event.description)) + '</p></a>';
      }).join('') + '</div>';
  }
  function eventHtml(id, state, t) {
    var event = findEvent(id);
    var stage = id === 'purchase' && state && has(STAGE_LABEL, state.stage) ? state.stage : 'all';
    var json = !!(state && state.json);
    var full = fullEvent(id, stage);
    var data = full.data;
    var rest = {};
    Object.keys(full).forEach(function (key) { if (key !== 'data') rest[key] = full[key]; });
    var code = json ? JSON.stringify(full, null, 2) : subscribeCode(id, stage);
    var noteText = json ? t('Illustrative event, not a real order.') + (id === 'purchase' && stage === 'all' ? t(' “All purchases” uses the initial order as an example.') : '') : t('Logs only. No data is sent to third parties.');
    return '<div class="evref-columns"><article>' +
      '<h1>' + esc(id) + '</h1><h3>' + esc(t(event.title)) + '</h3>' +
      '<div class="evref-tools"><button type="button" class="evref-jump" data-evref-jump>' + esc(t('View code ↓')) + '</button></div>' +
      '<p>' + rich(t(event.description)) + '</p><p class="evref-note">' + rich(t(event.note)) + '</p>' +
      '<h2>' + esc(t('Properties')) + '</h2><p>' + rich(t(id === 'add_shipping_info' ? 'Based on a shipping callback. Example values are fictional.' : 'Illustrative payload. Verify available fields in the SDK callback.')) + '</p>' +
      props(rest, t) +
      '<details class="evref-prop" open><summary><code>data</code><small>· ' + pascal(id) + 'Data</small></summary><div class="evref-children">' + props(data, t, id, 'data') + '</div></details>' +
      '</article><section class="evref-examples" data-evref-examples><h2>' + esc(t('Examples')) + '</h2>' +
      (id === 'purchase' ? '<select aria-label="' + esc(t('Purchase scenario')) + '" data-evref-stage>' + STAGES.map(function (item) { return '<option value="' + item[0] + '"' + (item[0] === stage ? ' selected' : '') + '>' + esc(t(item[1])) + '</option>'; }).join('') + '</select>' : '') +
      '<div class="evref-editor"><div class="evref-tabs"><button type="button" aria-pressed="' + !json + '" data-evref-tab="js">JavaScript</button><button type="button" aria-pressed="' + json + '" data-evref-tab="json">' + esc(t('Event data')) + '</button><button type="button" data-evref-copy="code">' + esc(t('Copy')) + '</button></div>' +
      '<pre tabindex="0" data-evref-code>' + highlight(code) + '</pre></div><small>' + esc(noteText) + '</small></section></div>' +
      '<div class="evref-notice" role="status" data-evref-notice></div>';
  }
  function referenceHtml(section, t) {
    var title = '';
    REFS.forEach(function (ref) { if (ref[0] === section) title = ref[1]; });
    var html = '<h1>' + esc(t(title)) + '</h1>';
    if (section === 'common') html += props(envelope('purchase'), t) + '<div class="evref-prop"><code>data</code> · Object<p>' + rich(t('Event-specific data. Use the same subscription syntax and read properties for the selected event.')) + '</p></div>';
    if (section === 'items') html += '<p>' + rich(t('Read items from event.data.checkout.lineItems. Each line may include a variant and product.')) + '</p>' + props(LINE_ITEM, t, undefined, 'lineItems');
    if (section === 'enums') html += props({checkout_type:'standard',purchase_stage:'checkout',post_purchase_offer_type:'upsell',post_purchase_offer_action:'accept'}, t);
    if (section === 'dedup') html += '<p>' + rich(t('Use one snippet per destination. Deduplicate purchases by event.data.event_id. Using parent_order_no would merge the initial and additional orders.')) + '</p><p class="evref-note">' + rich(t('Count BC1001 and its additional order BC1002 separately. Deduplicate retries at the destination. Avoid sending to an existing destination twice.')) + '</p>';
    return html;
  }
  function codeFor(id, state) {
    var stage = id === 'purchase' && state && has(STAGE_LABEL, state.stage) ? state.stage : 'all';
    return state && state.json ? JSON.stringify(fullEvent(id, stage), null, 2) : subscribeCode(id, stage);
  }

  /* "guide-preview/custom-pixel-list" and "guide-preview/custom-pixel-dialog" images in the Using custom pixels article. */
  var ICON_EDIT = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M11.5 2.5l2 2L6 12l-2.6.6L4 10z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';
  var ICON_DELETE = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M5 4.5l.6 8.5h4.8l.6-8.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';
  var ICON_CLOSE = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  var ICON_WARNING = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 2l6.5 11.5h-13z" fill="#f0a020"/><path d="M8 6.5v3.2M8 11.6v.1" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>';
  function previewHtml(kind, caption, t) {
    var inner;
    if (kind === 'list') {
      inner = '<div class="cpx-panel"><div class="cpx-card-header"><span aria-hidden="true" class="cpx-code-icon">&lt;/&gt;</span><div class="cpx-heading"><strong>' + esc(t('Customer events')) + '</strong><div class="cpx-hint">' + esc(t('Subscribe to checkout and post-purchase events with JavaScript.')) + ' <span class="cpx-link">' + esc(t('Learn more about pixels')) + '</span></div></div><span class="cpx-button">' + esc(t('Add custom pixel')) + '</span></div>' +
        '<table class="cpx-table" aria-label="' + esc(t('Customer events')) + '"><thead><tr><th scope="col">' + esc(t('Name')) + '</th><th scope="col">' + esc(t('Status')) + '</th><th scope="col">' + esc(t('Action')) + '</th></tr></thead><tbody>' +
        [['Affiliate purchase tracking', true], ['Checkout funnel analytics', false]].map(function (row) {
          return '<tr><td>' + esc(t(row[0])) + '</td><td><span class="cpx-switch' + (row[1] ? ' is-on' : '') + '" role="img" aria-label="' + esc(t(row[1] ? 'Enabled' : 'Disabled')) + '"></span></td><td><div class="cpx-actions">' + ICON_EDIT + ICON_DELETE + '</div></td></tr>';
        }).join('') + '</tbody></table></div>';
    } else {
      var template = t('// Step 1: Paste JavaScript only, without <script> tags.\n// Initialize your tracking tool or add standalone code here.') + '\n\n' +
        t('// Step 2 (optional): Uncomment the next 3 lines to log all standard events.') + "\n// analytics.subscribe('all_standard_events', (event) => {\n  // console.log(event.name);\n// });\n" +
        t('// To track purchases only, replace all_standard_events with purchase.');
      inner = '<div class="cpx-panel cpx-dialog"><div class="cpx-dialog-header"><strong>' + esc(t('Add custom pixel')) + '</strong><span class="cpx-hint">' + ICON_CLOSE + '</span></div>' +
        '<div><strong class="cpx-required">' + esc(t('Name')) + '</strong><div class="cpx-input" aria-hidden="true"></div><div class="cpx-hint">' + esc(t('This is an advanced feature that requires JavaScript knowledge.')) + '</div></div>' +
        '<div><div class="cpx-code-header"><strong class="cpx-required">' + esc(t('Tracking code')) + '</strong><span class="cpx-link">' + esc(t('View event reference')) + ' ↗</span></div>' +
        '<div class="cpx-warning">' + ICON_WARNING + '<span>' + esc(t("This pixel isn't subscribed to any events. It won't track customer activity until you subscribe to an event.")) + '</span></div>' +
        '<pre class="cpx-code"><code>' + esc(template) + '</code></pre></div>' +
        '<div class="cpx-footer"><span class="cpx-connect"><span class="cpx-check" aria-hidden="true"><svg viewBox="0 0 12 12" width="10" height="10"><path d="m2.5 6.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' + esc(t('Connect pixel')) + '</span><span class="cpx-button">' + esc(t('Cancel')) + '</span><span class="cpx-button cpx-primary">' + esc(t('Save')) + '</span></div></div>';
    }
    return '<figure class="guide-screenshot cpx-figure"><div class="guide-frame cpx-frame">' + inner + '</div><figcaption>' + esc(t(caption)) + '</figcaption></figure>';
  }

  window.HELP_EVENT_REFERENCE = {
    events: EVENTS,
    refs: REFS,
    overviewHtml: overviewHtml,
    eventHtml: eventHtml,
    referenceHtml: referenceHtml,
    codeFor: codeFor,
    previewHtml: previewHtml
  };
}());
