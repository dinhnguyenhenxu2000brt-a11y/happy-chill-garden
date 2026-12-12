// Reference estimate for one planting, sold at the standard warehouse price.
function cropEconomics(key, fertilized = false) {
 const crop = CROPS[key];
 const harvests = crop.regrow || 1;
 const care = fertilized ? GOODS.fertilizer.cost * harvests : 0;
 const yieldEstimate = expectedHarvest(crop) * harvests;
 const revenue = Math.round(crop.price * yieldEstimate);
 return {
  harvests, yieldEstimate, care, revenue, cost: crop.cost + care,
  profit: revenue - crop.cost - care,
  seconds: crop.seconds * harvests
 };
}

const CropEconomyUI = (() => {
 function init(host, selectCrop) {
  const panel = document.createElement('details');
  panel.className = 'crop-economy';
  const heading = document.createElement('summary');
  const details = document.createElement('dl');
  const note = document.createElement('small');
  note.textContent = 'Ước tính cho một lần gieo đến lần hái cuối, không dùng phân. Sản lượng là trung bình. Giá theo phiên chợ có thể thay đổi. Đất, tưới và công trình ảnh hưởng thưởng hoặc thời gian.';
  panel.append(heading);
  let picker;
  if (selectCrop) {
   picker = document.createElement('select');
   picker.setAttribute('aria-label', 'Giống cây cần xem');
   panel.append(picker);
  }
  panel.append(details, note);
  host.before(panel);

  function sync() {
   heading.textContent = 'Kinh tế giống cây' + (picker ? '' : ' · ' + CROPS[kind].name);
   if (!panel.open) return;
   if (picker) {
    const options = Object.keys(CROPS).filter(key => unlocked(state, key) || stock(state, key) || state.inventory[key]);
    if (picker.options.length !== options.length || options.some((key, i) => picker.options[i].value !== key)) {
     const prior = picker.value || kind;
     picker.replaceChildren(...options.map(key => new Option(CROPS[key].name, key)));
     if (options.includes(prior)) picker.value = prior;
    }
   }
   const key = picker ? picker.value : kind;
   const crop = CROPS[key];
   const estimate = cropEconomics(key);
   const fields = [
    ['Giá hạt', money(crop.cost)],
    ['Độ hiếm', CropCatalog.rarityNames[rarity(key)]],
    ['Địa phương', CropCatalog.regions[crop.region||'farm']],
    ['Mùa phù hợp', SEASONS.filter(s=>s.crops.includes(key)).map(s=>s.name).join(', ')||'Không có mùa ưu tiên'],
    ['Mở khóa', 'Cấp '+(crop.level||1)+(localCrop(key)?' · Khám phá '+CropCatalog.regions[crop.region]:'')],
    ['Đất phù hợp', crop.preferredSoils.map(id=>SOIL_BY_ID[id].name).join(', ')],
    ['Giá gốc', money(crop.price) + '/đơn vị'],
    ['Thời gian cơ bản', crop.seconds + ' giây/lần hái'],
    ['Sản lượng dự kiến', estimate.yieldEstimate.toLocaleString('vi-VN',{maximumFractionDigits:2}) + ' đơn vị/cả vòng đời'],
    ['Chi phí dự kiến', money(estimate.cost)],
    ['Lợi nhuận dự kiến', money(estimate.profit) + '/cả vòng đời'],
    ['Nếu bón mỗi lượt', money(cropEconomics(key, true).care) + ' tiền phân']
   ];
   if(crop.habitat)fields.push(['Sinh cảnh bắt buộc',SOIL_BY_ID[crop.habitat.soil].name+' · '+(crop.habitat.climate==='alpine'?'núi cao lạnh':'ôn hòa')]);
   if (crop.regrow) {
    fields.splice(3, 0, ['Số lần thu hoạch', String(estimate.harvests)]);
    fields.push(['Lợi nhuận bình quân', money(Math.round(estimate.profit / estimate.harvests)) + '/lần hái']);
   }
   const signature = JSON.stringify(fields);
   if (details.dataset.values === signature) return;
   details.dataset.values = signature;
   details.replaceChildren(...fields.flatMap(([label, value]) => {
    const term = document.createElement('dt'), definition = document.createElement('dd');
    term.textContent = label; definition.textContent = value;
    return [term, definition];
   }));
  }

  panel.addEventListener('toggle', sync);
  if (picker) picker.onchange = sync;
  return sync;
 }
 return {init};
})();
