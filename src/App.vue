<template>
  <div class="app-root">
    <div id="map-container" class="map-container"></div>

    <!-- Top floating bar -->
    <div class="top-bar">
      <div class="day-tabs">
        <button
          v-for="d in tripDays"
          :key="d.day"
          class="day-tab"
          :class="{ active: selectedDay === d.day }"
          :style="selectedDay === d.day ? { background: d.color, borderColor: d.color } : {}"
          @click="selectDay(d.day)"
        >
          {{ d.label }}
        </button>
        <button
          class="day-tab day-tab-all"
          :class="{ active: selectedDay === 0 }"
          @click="selectDay(0)"
        >
          全部
        </button>
      </div>
    </div>

    <!-- Map layer toggle (right side) -->
    <div class="layer-toggle">
      <button
        class="layer-btn"
        :class="{ active: mapLayerMode === 'standard' }"
        @click="switchMapLayer('standard')"
      >
        标准
      </button>
      <button
        class="layer-btn"
        :class="{ active: mapLayerMode === 'satellite' }"
        @click="switchMapLayer('satellite')"
      >
        影像
      </button>
    </div>

    <!-- Bottom drawer (mobile) -->
    <div
      class="bottom-drawer"
      :class="{ dragging: isDragging }"
      :style="drawerStyle"
      @touchstart.passive="onDrawerTouchStart"
      @touchmove.prevent="onDrawerTouchMove"
      @touchend="onDrawerTouchEnd"
      @mousedown="onDrawerMouseDown"
    >
      <div class="drawer-handle" @click="toggleDrawerLevel">
        <div class="handle-bar"></div>
        <div class="handle-title">
          {{ currentDayTitle }}
        </div>
      </div>
      <div class="drawer-content">
        <template v-if="selectedDay === 0">
          <div v-for="d in tripDays" :key="d.day" class="day-group">
            <div class="day-group-header" :style="{ color: d.color }">
              {{ d.label }} · {{ d.date }} · {{ d.title }}
            </div>
            <div
              v-for="(loc, idx) in d.locations"
              :key="`${d.day}-${idx}`"
              class="location-card"
              @click="focusLocation(d.day, idx)"
            >
              <div class="loc-seq" :style="{ background: d.color }">{{ idx + 1 }}</div>
              <div class="loc-info">
                <div class="loc-name">
                  <span class="loc-icon">{{ typeIcons[loc.type] }}</span>
                  {{ loc.name }}
                </div>
                <div class="loc-time">{{ loc.time }}</div>
                <div class="loc-desc">{{ loc.description }}</div>
              </div>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="day-header" :style="{ borderColor: currentDayColor }">
            <span class="day-header-label" :style="{ background: currentDayColor }">
              {{ currentDayData?.label }}
            </span>
            <span class="day-header-date">{{ currentDayData?.date }}</span>
            <span class="day-header-title">{{ currentDayData?.title }}</span>
          </div>
          <div
            v-for="(loc, idx) in currentDayData?.locations"
            :key="idx"
            class="location-card"
            @click="focusLocation(selectedDay, idx)"
          >
            <div class="loc-seq" :style="{ background: currentDayColor }">{{ idx + 1 }}</div>
            <div class="loc-info">
              <div class="loc-name">
                <span class="loc-icon">{{ typeIcons[loc.type] }}</span>
                {{ loc.name }}
              </div>
              <div class="loc-time">{{ loc.time }}</div>
              <div class="loc-desc">{{ loc.description }}</div>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { tripDays, typeIcons } from './tripData';
import {
  loadAmap,
  initMap,
  clearDayMarkers,
  addDayMarker,
  addDayPolyline,
  fitDayView,
  panTo,
  buildInfoContent,
  type MapHandle,
} from './mapController';

let AMapInstance: any = null;
let mapHandle: MapHandle | null = null;
let satelliteLayer: any = null;
let standardLayer: any = null;

const selectedDay = ref(1);
const mapLayerMode = ref<'standard' | 'satellite'>('standard');

const currentDayData = computed(() => tripDays.find((d) => d.day === selectedDay.value));
const currentDayColor = computed(() => currentDayData.value?.color ?? '#3b82f6');
const currentDayTitle = computed(() => {
  if (selectedDay.value === 0) return '珠海 4天3晚亲子游';
  const d = currentDayData.value;
  return d ? `${d.label} · ${d.date} ${d.title}` : '';
});

// Drawer state
const drawerLevel = ref<0 | 1 | 2>(1); // 0=collapsed, 1=half, 2=full
const drawerHeight = ref(0);
const isDragging = ref(false);
const dragStartY = ref(0);
const dragStartHeight = ref(0);

const COLLAPSED_H = 60;

function getHalfHeight() {
  return Math.round(window.innerHeight * 0.4);
}
function getFullHeight() {
  return Math.round(window.innerHeight * 0.8);
}

const drawerStyle = computed(() => {
  return { height: drawerHeight.value + 'px' };
});

function syncDrawerHeight() {
  if (drawerLevel.value === 0) drawerHeight.value = COLLAPSED_H;
  else if (drawerLevel.value === 1) drawerHeight.value = getHalfHeight();
  else drawerHeight.value = getFullHeight();
}

function toggleDrawerLevel() {
  drawerLevel.value = ((drawerLevel.value + 1) % 3) as 0 | 1 | 2;
  syncDrawerHeight();
}

function onDrawerTouchStart(e: TouchEvent) {
  isDragging.value = true;
  dragStartY.value = e.touches[0].clientY;
  dragStartHeight.value = drawerHeight.value;
}

function onDrawerTouchMove(e: TouchEvent) {
  if (!isDragging.value) return;
  const deltaY = e.touches[0].clientY - dragStartY.value;
  const newH = Math.max(COLLAPSED_H, Math.min(getFullHeight(), dragStartHeight.value - deltaY));
  drawerHeight.value = newH;
}

function onDrawerTouchEnd() {
  if (!isDragging.value) return;
  isDragging.value = false;
  const h = drawerHeight.value;
  const half = getHalfHeight();
  const full = getFullHeight();
  if (h < (COLLAPSED_H + half) / 2) {
    drawerLevel.value = 0;
  } else if (h < (half + full) / 2) {
    drawerLevel.value = 1;
  } else {
    drawerLevel.value = 2;
  }
  syncDrawerHeight();
}

function onDrawerMouseDown(e: MouseEvent) {
  isDragging.value = true;
  dragStartY.value = e.clientY;
  dragStartHeight.value = drawerHeight.value;

  const onMove = (ev: MouseEvent) => {
    if (!isDragging.value) return;
    const deltaY = ev.clientY - dragStartY.value;
    const newH = Math.max(COLLAPSED_H, Math.min(getFullHeight(), dragStartHeight.value - deltaY));
    drawerHeight.value = newH;
  };
  const onUp = () => {
    isDragging.value = false;
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
    const h = drawerHeight.value;
    const half = getHalfHeight();
    const full = getFullHeight();
    if (h < (COLLAPSED_H + half) / 2) {
      drawerLevel.value = 0;
    } else if (h < (half + full) / 2) {
      drawerLevel.value = 1;
    } else {
      drawerLevel.value = 2;
    }
    syncDrawerHeight();
  };
  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onUp);
}

// Map logic
function selectDay(day: number) {
  selectedDay.value = day;
  renderMapMarkers();
}

function renderMapMarkers() {
  if (!mapHandle || !AMapInstance) return;
  clearDayMarkers(mapHandle);

  const daysToShow = selectedDay.value === 0 ? tripDays : tripDays.filter((d) => d.day === selectedDay.value);

  for (const d of daysToShow) {
    const points: Array<[number, number]> = [];
    for (let i = 0; i < d.locations.length; i++) {
      const loc = d.locations[i];
      const id = `day${d.day}-${i}`;
      const seqNum = i + 1;
      addDayMarker(
        mapHandle,
        AMapInstance,
        id,
        loc.lng,
        loc.lat,
        seqNum,
        d.day,
        d.color,
        loc.name,
        loc.time,
        loc.description,
      );
      points.push([loc.lng, loc.lat]);
    }
    addDayPolyline(mapHandle, AMapInstance, `day${d.day}`, points, d.color);
  }

  const allPositions: Array<[number, number]> = [];
  for (const d of daysToShow) {
    for (const loc of d.locations) {
      allPositions.push([loc.lng, loc.lat]);
    }
  }
  fitDayView(mapHandle, allPositions);
}

function focusLocation(day: number, idx: number) {
  const d = tripDays.find((t) => t.day === day);
  if (!d || !d.locations[idx] || !mapHandle) return;
  const loc = d.locations[idx];
  const seqNum = idx + 1;
  panTo(mapHandle, loc.lng, loc.lat, 15);

  const markerId = `day${day}-${idx}`;
  const marker = mapHandle.markers.get(markerId);
  if (marker) {
    const content = buildInfoContent(seqNum, day, d.color, loc.name, loc.time, loc.description, loc.lng, loc.lat);
    mapHandle.infoWindow.setContent(content);
    mapHandle.infoWindow.open(mapHandle.map, [loc.lng, loc.lat]);
  }
}

function switchMapLayer(mode: 'standard' | 'satellite') {
  if (!mapHandle) return;
  mapLayerMode.value = mode;
  if (mode === 'satellite') {
    mapHandle.map.remove(standardLayer);
    mapHandle.map.add(satelliteLayer);
  } else {
    mapHandle.map.remove(satelliteLayer);
    mapHandle.map.add(standardLayer);
  }
}

function handleResize() {
  syncDrawerHeight();
}

onMounted(async () => {
  syncDrawerHeight();
  window.addEventListener('resize', handleResize);

  try {
    AMapInstance = await loadAmap();
    mapHandle = initMap(AMapInstance, 'map-container');

    satelliteLayer = new AMapInstance.TileLayer.Satellite();
    standardLayer = new AMapInstance.TileLayer();

    mapHandle.map.on('complete', () => {
      renderMapMarkers();
    });
  } catch {
    // map load failed silently
  }
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize);
  mapHandle?.destroy();
});
</script>
