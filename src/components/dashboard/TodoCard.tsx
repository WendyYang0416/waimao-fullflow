import { ClockCircleOutlined } from '@ant-design/icons';
import { Checkbox } from 'antd';
import EmptyState from '@/components/common/EmptyState';
import SectionCard from '@/components/common/SectionCard';
import { useI18n } from '@/i18n';
import type { TodoItem } from '@/types';
import { formatDate } from '@/utils/format';

interface TodoCardProps {
  todos: TodoItem[];
  onToggle: (id: string, done: boolean) => void;
}

/** 今日待办：勾选后写回 mock，并同步头部统计 */
export default function TodoCard({ todos, onToggle }: TodoCardProps) {
  const { t, locale } = useI18n();
  const doneCount = todos.filter((item) => item.done).length;

  return (
    <SectionCard
      title={t('dashboard.todo.title')}
      extra={
        <span className="text-[11.5px] tabular-nums text-ink-400">
          {t('dashboard.todo.count', { done: doneCount, total: todos.length })}
        </span>
      }
    >
      {todos.length === 0 ? (
        <EmptyState description={t('dashboard.todo.empty')} />
      ) : (
        <ul className="m-0 list-none p-0">
          {todos.map((todo) => (
            <li
              key={todo.id}
              className="flex items-start gap-3 border-t border-[#F4F7FB] px-5 py-3 first:border-t-0"
            >
              <Checkbox
                checked={todo.done}
                onChange={(event) => onToggle(todo.id, event.target.checked)}
                className="mt-0.5"
              />
              <div className="min-w-0 flex-1">
                <p
                  className={[
                    'm-0 text-[13px] leading-5',
                    todo.done ? 'text-ink-400 line-through' : 'text-ink-900',
                  ].join(' ')}
                >
                  {locale === 'zh-CN' ? todo.title : todo.titleEn}
                </p>
                <div className="mt-1 flex items-center gap-1.5 text-[11.5px] text-ink-400">
                  {todo.priority === 'high' && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F04438]" />
                  )}
                  <ClockCircleOutlined />
                  <span className="tabular-nums">{formatDate(todo.dueDate, 'MM-DD')}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
