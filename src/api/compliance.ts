import { delay } from '@/mock/helpers';
import { seedComplianceRules } from '@/mock/seed/compliance';
import type { ComplianceCategory, ComplianceItem, ComplianceQueryResult, CountryCode } from '@/types';
import { ApiError } from './http';

export interface ComplianceQuery {
  productName: string;
  country: CountryCode;
  /** 从示例品类直接查询时传入，按品类命中规则（不依赖当前界面语言的关键词） */
  category?: ComplianceCategory;
}

const LEVEL_WEIGHT = { mandatory: 0, recommended: 1, conditional: 2 } as const;

/**
 * 合规资质查询（mock 知识库）
 * 同一产品可能命中多个品类（如「木制玩具」），结果按 code 去重后分级排序。
 */
export async function queryCompliance({
  productName,
  country,
  category,
}: ComplianceQuery): Promise<ComplianceQueryResult> {
  await delay(520);
  const name = productName.trim();
  if (!name) throw new ApiError('请输入产品名称', 400);

  const lower = name.toLowerCase();
  const matchedRules = seedComplianceRules.filter((rule) => {
    if (rule.country !== country) return false;
    // 品类查询按规则 id 前缀命中（规则 id 形如 textile-fr）
    if (category) return rule.id.startsWith(`${category}-`);
    return rule.productKeywords.some((keyword) => lower.includes(keyword.toLowerCase()));
  });

  const seen = new Set<string>();
  const items: ComplianceItem[] = [];
  matchedRules.forEach((rule) => {
    rule.items.forEach((item) => {
      if (seen.has(item.code)) return;
      seen.add(item.code);
      items.push(item);
    });
  });

  items.sort((a, b) => LEVEL_WEIGHT[a.level] - LEVEL_WEIGHT[b.level]);

  return {
    matched: items.length > 0,
    productName: name,
    country,
    lastUpdated: '2026-11-30',
    items,
  };
}
