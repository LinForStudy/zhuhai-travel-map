import AMapLoader from '@amap/amap-jsapi-loader';

const AMAP_KEY = import.meta.env.VITE_AMAP_KEY;
const AMAP_SECURITY_CODE = import.meta.env.VITE_AMAP_SECURITY_CODE;

export interface MapHandle {
  map: any;
  markers: Map<string, any>;
  polylines: Map<string, any>;
  infoWindow: any;
  destroy: () => void;
}

export async function loadAmap(): Promise<any> {
  if (!AMAP_KEY || !AMAP_SECURITY_CODE) {
    throw new Error('Missing VITE_AMAP_KEY or VITE_AMAP_SECURITY_CODE.');
  }

  (window as any)._AMapSecurityConfig = {
    securityJsCode: AMAP_SECURITY_CODE,
  };

  const AMap = await AMapLoader.load({
    key: AMAP_KEY,
    version: '2.0',
    plugins: ['AMap.Scale', 'AMap.ToolBar', 'AMap.InfoWindow'],
  });
  AMap.getConfig().appname = 'amap-jsapi-skill';
  return AMap;
}

export function initMap(AMap: any, containerId: string): MapHandle {
  const map = new AMap.Map(containerId, {
    viewMode: '2D',
    zoom: 12,
    center: [113.58, 22.26],
  });

  map.addControl(new AMap.Scale());
  map.addControl(new AMap.ToolBar({ position: 'RB' }));

  const infoWindow = new AMap.InfoWindow({
    isCustom: true,
    offset: new AMap.Pixel(0, -30),
    closeWhenClickMap: true,
  });

  (window as any).__closeInfoWindow = () => infoWindow.close();

  const handle: MapHandle = {
    map,
    markers: new Map(),
    polylines: new Map(),
    infoWindow,
    destroy() {
      handle.markers.clear();
      handle.polylines.clear();
      map.destroy();
    },
  };
  return handle;
}

export function clearDayMarkers(handle: MapHandle): void {
  handle.markers.forEach((m) => handle.map.remove(m));
  handle.markers.clear();
  handle.polylines.forEach((p) => handle.map.remove(p));
  handle.polylines.clear();
}

export function addDayMarker(
  handle: MapHandle,
  AMap: any,
  id: string,
  lng: number,
  lat: number,
  seqNum: number,
  dayNum: number,
  color: string,
  name: string,
  time: string,
  description: string,
): void {
  const marker = new AMap.Marker({
    position: [lng, lat],
    title: name,
    content: `<div class="day-marker" style="background:${color};border-color:${color}">
      <span class="day-marker-num">${seqNum}</span>
    </div>`,
    offset: new AMap.Pixel(-16, -16),
    zIndex: 120,
  });

  marker.on('click', () => {
    const content = buildInfoContent(seqNum, dayNum, color, name, time, description, lng, lat);
    handle.infoWindow.setContent(content);
    handle.infoWindow.open(handle.map, [lng, lat]);
  });

  handle.map.add(marker);
  handle.markers.set(id, marker);
}

export function buildInfoContent(
  seqNum: number,
  dayNum: number,
  color: string,
  name: string,
  time: string,
  description: string,
  lng: number,
  lat: number,
): string {
  const navUrl = `https://uri.amap.com/navigation?to=${lng},${lat},${encodeURIComponent(name)}&mode=car&callnative=1`;
  return `
    <div class="amap-info-popup">
      <button class="amap-info-close" onclick="window.__closeInfoWindow()">✕</button>
      <div class="amap-info-text">
        <div class="amap-info-name">${escapeHtml(name)}</div>
        <div class="amap-info-time">Day${dayNum} 第${seqNum}站 · ${escapeHtml(time)}</div>
        <div class="amap-info-desc">${escapeHtml(description)}</div>
      </div>
      <a class="amap-nav-btn" href="${navUrl}" target="_blank" style="border-color:${color};color:${color}">
        导航到这里
      </a>
    </div>
  `;
}

export function addDayPolyline(
  handle: MapHandle,
  AMap: any,
  dayKey: string,
  points: Array<[number, number]>,
  color: string,
): void {
  if (points.length < 2) return;
  const polyline = new AMap.Polyline({
    path: points,
    strokeColor: color,
    strokeOpacity: 0.7,
    strokeWeight: 3,
    strokeStyle: 'solid',
    lineJoin: 'round',
    lineCap: 'round',
    zIndex: 50,
  });
  handle.map.add(polyline);
  handle.polylines.set(dayKey, polyline);
}

export function fitDayView(handle: MapHandle, positions: Array<[number, number]>): void {
  if (positions.length === 0) return;
  const markers: any[] = [];
  handle.markers.forEach((m) => markers.push(m));
  if (markers.length > 0) {
    handle.map.setFitView(markers, false, [60, 40, 80, 40]);
  }
}

export function panTo(handle: MapHandle, lng: number, lat: number, zoom?: number): void {
  if (zoom) handle.map.setZoom(zoom);
  handle.map.setCenter([lng, lat]);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
