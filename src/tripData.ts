export interface TripLocation {
  name: string;
  lng: number;
  lat: number;
  type: 'transport' | 'hotel' | 'attraction' | 'food';
  time: string;
  description: string;
}

export interface TripDay {
  day: number;
  label: string;
  date: string;
  title: string;
  color: string;
  locations: TripLocation[];
}

export const tripDays: TripDay[] = [
  {
    day: 1,
    label: 'Day1',
    date: '9.30',
    title: '抵达缓冲日',
    color: '#3b82f6',
    locations: [
      {
        name: '珠海站',
        lng: 113.550064,
        lat: 22.215235,
        type: 'transport',
        time: '14:48',
        description: 'G393 武汉10:09→珠海14:48，抵达后打车/公交到酒店',
      },
      {
        name: '全季酒店(香炉湾城市阳台店)',
        lng: 113.582000,
        lat: 22.265000,
        type: 'hotel',
        time: '15:30',
        description: '办理入住，放下行李整理赶海装备',
      },
      {
        name: '香炉湾沙滩',
        lng: 113.583300,
        lat: 22.266700,
        type: 'attraction',
        time: '16:30',
        description: '步行可达，踏浪堆沙、看日落',
      },
      {
        name: '颓记茶餐厅',
        lng: 113.587500,
        lat: 22.259800,
        type: 'food',
        time: '18:00',
        description: '吉大店，晚餐后早点休息',
      },
    ],
  },
  {
    day: 2,
    label: 'Day2',
    date: '10.1',
    title: '唐家湾+淇澳岛赶海',
    color: '#22c55e',
    locations: [
      {
        name: '唐家湾古镇',
        lng: 113.553000,
        lat: 22.318000,
        type: 'attraction',
        time: '10:10',
        description: '山房路老街闲逛，公交K1/K3直达',
      },
      {
        name: '共乐园',
        lng: 113.590103,
        lat: 22.362930,
        type: 'attraction',
        time: '11:00',
        description: '散步闲逛，看本地特色园林',
      },
      {
        name: '淇澳岛红树林',
        lng: 113.635706,
        lat: 22.414662,
        type: 'attraction',
        time: '13:30',
        description: '木栈道看招潮蟹、弹涂鱼，打车进岛',
      },
      {
        name: '南芒湾',
        lng: 113.640000,
        lat: 22.400000,
        type: 'attraction',
        time: '15:00',
        description: '按低潮时间赶海，滩涂寻宝',
      },
      {
        name: '全季酒店(香炉湾城市阳台店)',
        lng: 113.582000,
        lat: 22.265000,
        type: 'hotel',
        time: '18:00',
        description: '返回酒店，自助洗衣烘干赶海脏衣物',
      },
    ],
  },
  {
    day: 3,
    label: 'Day3',
    date: '10.2',
    title: '情侣路精华线',
    color: '#f97316',
    locations: [
      {
        name: '珠海渔女',
        lng: 113.588221,
        lat: 22.261726,
        type: 'attraction',
        time: '09:30',
        description: '步行打卡珠海地标',
      },
      {
        name: '城市阳台',
        lng: 113.581915,
        lat: 22.264121,
        type: 'attraction',
        time: '10:30',
        description: '观景台看海景，商圈吃饭避暑休息',
      },
      {
        name: '野狸岛/日月贝',
        lng: 113.576800,
        lat: 22.285600,
        type: 'attraction',
        time: '15:30',
        description: '租亲子单车环岛，待到日月贝亮灯看夜景',
      },
    ],
  },
  {
    day: 4,
    label: 'Day4',
    date: '10.3',
    title: '松弛收尾返程',
    color: '#a855f7',
    locations: [
      {
        name: '香炉湾沙滩',
        lng: 113.583300,
        lat: 22.266700,
        type: 'attraction',
        time: '09:00',
        description: '睡到自然醒，再去沙滩轻松玩沙（或去珠海博物馆）',
      },
      {
        name: '全季酒店(香炉湾城市阳台店)',
        lng: 113.582000,
        lat: 22.265000,
        type: 'hotel',
        time: '11:30',
        description: '回酒店取行李',
      },
      {
        name: '珠海站',
        lng: 113.550064,
        lat: 22.215235,
        type: 'transport',
        time: '14:00',
        description: '搭乘下午高铁返回武汉',
      },
    ],
  },
];

export const typeIcons: Record<TripLocation['type'], string> = {
  transport: '🚄',
  hotel: '🏨',
  attraction: '🏖',
  food: '🍽',
};
