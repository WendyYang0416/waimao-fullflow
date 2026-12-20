import type { TodoItem, TrendPoint } from '@/types';

/** 今日待办（工作台展示，标题做中英双语） */
export const seedTodos: TodoItem[] = [
  {
    id: 'todo-1',
    title: '跟进 Maison Lumière 的样品反馈',
    titleEn: 'Follow up sample feedback from Maison Lumière',
    dueDate: '2026-12-19',
    priority: 'high',
    done: false,
  },
  {
    id: 'todo-2',
    title: '确认发往 Valencia 的 40HQ 订舱',
    titleEn: 'Confirm 40HQ booking to Valencia',
    dueDate: '2026-12-19',
    priority: 'high',
    done: false,
  },
  {
    id: 'todo-3',
    title: '准备巴西订单的 INMETRO 资料',
    titleEn: 'Prepare INMETRO documents for Brazil order',
    dueDate: '2026-12-21',
    priority: 'normal',
    done: false,
  },
  {
    id: 'todo-4',
    title: '核对 12 月回款与应收账款',
    titleEn: 'Reconcile December payments and receivables',
    dueDate: '2026-12-22',
    priority: 'normal',
    done: false,
  },
  {
    id: 'todo-5',
    title: '更新圣诞饰品 2027 年报价单',
    titleEn: 'Update 2027 quotation for Christmas ornaments',
    dueDate: '2026-12-24',
    priority: 'normal',
    done: true,
  },
  {
    id: 'todo-6',
    title: '回复 Casa Mia Import 的目录询盘',
    titleEn: 'Reply to catalog inquiry from Casa Mia Import',
    dueDate: '2026-12-19',
    priority: 'high',
    done: false,
  },
];

/** 近 12 个月出口额（USD，示例数据） */
export const exportTrend: TrendPoint[] = [
  { month: '2026-01', value: 186400 },
  { month: '2026-02', value: 142800 },
  { month: '2026-03', value: 213500 },
  { month: '2026-04', value: 198200 },
  { month: '2026-05', value: 236900 },
  { month: '2026-06', value: 221400 },
  { month: '2026-07', value: 258700 },
  { month: '2026-08', value: 247300 },
  { month: '2026-09', value: 289600 },
  { month: '2026-10', value: 312800 },
  { month: '2026-11', value: 297400 },
  { month: '2026-12', value: 336200 },
];

/** 近 12 个月回款额（USD，示例数据） */
export const paymentTrend: TrendPoint[] = [
  { month: '2026-01', value: 168900 },
  { month: '2026-02', value: 154200 },
  { month: '2026-03', value: 192600 },
  { month: '2026-04', value: 205400 },
  { month: '2026-05', value: 218700 },
  { month: '2026-06', value: 232100 },
  { month: '2026-07', value: 241500 },
  { month: '2026-08', value: 236800 },
  { month: '2026-09', value: 264300 },
  { month: '2026-10', value: 281900 },
  { month: '2026-11', value: 305600 },
  { month: '2026-12', value: 318400 },
];
