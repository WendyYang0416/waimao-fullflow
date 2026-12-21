import { db } from '@/mock/db';
import { clone, delay, includesKeyword, paginate } from '@/mock/helpers';
import type { PageQuery, PageResult, Product } from '@/types';
import { ApiError } from './http';

export interface ProductQuery extends PageQuery {
  category?: string;
  material?: string;
  customizable?: boolean;
}

/** 产品列表：支持产品名 / 类别 / 材质搜索与分类筛选 */
export async function getProducts(query: ProductQuery): Promise<PageResult<Product>> {
  await delay();
  const filtered = db.products.filter((product) => {
    const matchKeyword = includesKeyword(
      [product.name, product.nameEn, product.category, product.categoryEn, product.material, product.materialEn, product.sku],
      query.keyword,
    );
    const matchCategory = !query.category || product.category === query.category;
    const matchMaterial = !query.material || product.material === query.material;
    const matchCustomizable =
      query.customizable === undefined || product.customizable === query.customizable;
    return matchKeyword && matchCategory && matchMaterial && matchCustomizable;
  });

  return paginate(clone(filtered), query.page, query.pageSize);
}

export interface ProductFilterOption {
  /** 中文值，作为查询条件与内部标识 */
  value: string;
  /** 英文展示值，非中文界面使用 */
  labelEn: string;
}

/** 筛选项字典，从现有数据中提取（同时返回英文名，便于多语言展示） */
export async function getProductFilters(): Promise<{
  categories: ProductFilterOption[];
  materials: ProductFilterOption[];
}> {
  await delay(120);

  const toOptions = (rows: Product[], pickZh: (p: Product) => string, pickEn: (p: Product) => string) => {
    const map = new Map<string, string>();
    rows.forEach((row) => {
      const value = pickZh(row);
      if (!map.has(value)) map.set(value, pickEn(row));
    });
    return Array.from(map, ([value, labelEn]) => ({ value, labelEn }));
  };

  return {
    categories: toOptions(
      db.products,
      (product) => product.category,
      (product) => product.categoryEn,
    ),
    materials: toOptions(
      db.products,
      (product) => product.material,
      (product) => product.materialEn,
    ),
  };
}

export async function getAllProducts(): Promise<Product[]> {
  await delay(120);
  return clone(db.products);
}

/** 产品表单提交载荷 */
export type ProductInput = Omit<Product, 'id'>;

/** 新建产品：编码（sku）唯一 */
export async function createProduct(input: ProductInput): Promise<Product> {
  await delay();
  const duplicated = db.products.some((product) => product.sku.toLowerCase() === input.sku.toLowerCase());
  if (duplicated) throw new ApiError('该编码已存在', 409);

  const product: Product = {
    ...input,
    id: `p-${Date.now()}`,
  };
  db.products.unshift(product);
  return clone(product);
}
