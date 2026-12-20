import { DownloadOutlined, PrinterOutlined } from '@ant-design/icons';
import { App, Button, Card, Drawer, Skeleton } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import {
  generateDocument,
  getDocumentOrders,
  getDocumentSlots,
  updateDocumentStatus,
  type DocumentSlot,
} from '@/api/documents';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import PageHeader from '@/components/common/PageHeader';
import StatusTag from '@/components/common/StatusTag';
import DocTypeCard from '@/components/documents/DocTypeCard';
import DocumentPaper from '@/components/documents/DocumentPaper';
import OrderPicker from '@/components/documents/OrderPicker';
import { DOC_LABEL_KEY, DOC_META } from '@/components/documents/docMeta';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useI18n } from '@/i18n';
import type { DocType, TradeDocument } from '@/types';
import { DOC_TYPES } from '@/utils/constants';
import { countryName } from '@/utils/country';
import { formatCurrency, formatDate } from '@/utils/format';

/** 单证中心：选择订单 → 生成/确认/导出 6 类单证 → 纸张式预览与打印 */
export default function DocumentsPage() {
  const { t, locale } = useI18n();
  const { message } = App.useApp();

  const ordersQuery = useAsyncData(getDocumentOrders, []);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewType, setPreviewType] = useState<DocType | null>(null);
  const [busyType, setBusyType] = useState<DocType | null>(null);

  const slotsQuery = useAsyncData<DocumentSlot[]>(
    () => (selectedId ? getDocumentSlots(selectedId) : Promise.resolve([])),
    [selectedId],
  );

  // 首次加载后默认选中最新订单
  useEffect(() => {
    if (!selectedId && ordersQuery.data?.length) {
      setSelectedId(ordersQuery.data[0].id);
    }
  }, [ordersQuery.data, selectedId]);

  const selectedOrder = useMemo(
    () => ordersQuery.data?.find((order) => order.id === selectedId) ?? null,
    [ordersQuery.data, selectedId],
  );

  const slots = useMemo(() => slotsQuery.data ?? [], [slotsQuery.data]);
  const generatedCount = slots.filter((slot) => slot.document).length;
  const previewDoc = slots.find((slot) => slot.type === previewType)?.document;

  const refresh = () => slotsQuery.reload();

  const handleSelectOrder = (id: string) => {
    setSelectedId(id);
    setPreviewType(null);
  };

  const handleGenerate = async (type: DocType) => {
    if (!selectedId) return;
    setBusyType(type);
    try {
      await generateDocument(selectedId, type);
      message.success(t('docs.generated'));
      refresh();
      setPreviewType(type);
    } catch (error) {
      message.error(error instanceof Error ? error.message : String(error));
    } finally {
      setBusyType(null);
    }
  };

  const handleConfirm = async (doc: TradeDocument) => {
    try {
      await updateDocumentStatus(doc.id, 'confirmed');
      message.success(t('docs.confirmed'));
      refresh();
    } catch (error) {
      message.error(error instanceof Error ? error.message : String(error));
    }
  };

  const handleExport = async (doc: TradeDocument) => {
    try {
      await updateDocumentStatus(doc.id, 'exported');
      message.success(t('docs.exported'));
      refresh();
    } catch (error) {
      message.error(error instanceof Error ? error.message : String(error));
    }
  };

  // 打印时仅保留单证纸张（见 styles/index.css 的 @media print）
  const handlePrint = () => window.print();
  const handleExportPdf = () => message.info(t('docs.exportPending'));

  return (
    <div>
      <PageHeader title={t('nav.documents')} subtitle={t('page.documents.subtitle')} />

      {ordersQuery.error ? (
        <Card className="!rounded-2xl !border-[#E8EDF5]">
          <ErrorState message={ordersQuery.error} onRetry={ordersQuery.reload} />
        </Card>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[300px_minmax(0,1fr)]">
          <OrderPicker
            orders={ordersQuery.data ?? []}
            selectedId={selectedId}
            loading={ordersQuery.loading}
            onSelect={handleSelectOrder}
          />

          <div className="flex min-w-0 flex-col gap-4">
            {selectedOrder ? (
              <>
                <Card
                  className="!rounded-2xl !border-[#E8EDF5]"
                  styles={{ body: { padding: 16 } }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                      <div>
                        <div className="text-[11px] text-ink-400">{t('orders.field.orderNo')}</div>
                        <div className="mt-0.5 flex items-center gap-2">
                          <span className="text-[14px] font-semibold text-ink-900">
                            {selectedOrder.orderNo}
                          </span>
                          <StatusTag kind="order" value={selectedOrder.status} />
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-ink-400">{t('common.customer')}</div>
                        <div className="mt-0.5 text-[13px] text-ink-900">
                          {selectedOrder.customerName}
                          <span className="ms-1.5 text-[11.5px] text-ink-400">
                            {countryName(selectedOrder.country, locale)}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-ink-400">{t('common.amount')}</div>
                        <div className="mt-0.5 text-[13px] font-medium tabular-nums text-ink-900">
                          {formatCurrency(selectedOrder.totalAmount, selectedOrder.currency, locale)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-ink-400">{t('orders.field.etd')}</div>
                        <div className="mt-0.5 text-[13px] tabular-nums text-ink-900">
                          {formatDate(selectedOrder.etd)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-ink-400">{t('orders.field.destination')}</div>
                        <div className="mt-0.5 text-[13px] text-ink-900">
                          {selectedOrder.incoterm} · {selectedOrder.destinationPort}
                        </div>
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-50 px-2.5 py-1 text-[11.5px] text-ink-500">
                      {t('docs.progress', { done: generatedCount, total: DOC_TYPES.length })}
                    </div>
                  </div>
                </Card>

                {slotsQuery.error ? (
                  <Card className="!rounded-2xl !border-[#E8EDF5]">
                    <ErrorState message={slotsQuery.error} onRetry={refresh} />
                  </Card>
                ) : slotsQuery.loading ? (
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {DOC_TYPES.map((type) => (
                      <Card key={type} className="!rounded-2xl !border-[#E8EDF5]">
                        <Skeleton active title={false} paragraph={{ rows: 2 }} />
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {DOC_TYPES.map((type) => {
                      const slot = slots.find((item) => item.type === type);
                      return (
                        <DocTypeCard
                          key={type}
                          type={type}
                          document={slot?.document}
                          busy={busyType === type}
                          onGenerate={() => handleGenerate(type)}
                          onPreview={() => setPreviewType(type)}
                          onConfirm={() => slot?.document && handleConfirm(slot.document)}
                          onExport={() => slot?.document && handleExport(slot.document)}
                        />
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <Card className="!rounded-2xl !border-[#E8EDF5]">
                <EmptyState description={t('docs.empty')} />
              </Card>
            )}
          </div>
        </div>
      )}

      <Drawer
        open={Boolean(previewType && previewDoc && selectedOrder)}
        onClose={() => setPreviewType(null)}
        width={880}
        title={
          previewType
            ? `${t(DOC_LABEL_KEY[previewType])} · ${DOC_META[previewType].en}`
            : undefined
        }
        footer={
          <div className="flex flex-wrap items-center justify-end gap-2">
            {previewDoc?.status === 'generated' && (
              <Button type="primary" onClick={() => handleConfirm(previewDoc)}>
                {t('docs.confirmDoc')}
              </Button>
            )}
            {previewDoc?.status === 'confirmed' && (
              <Button onClick={() => handleExport(previewDoc)}>{t('docs.markExported')}</Button>
            )}
            <Button icon={<PrinterOutlined />} onClick={handlePrint}>
              {t('docs.print')}
            </Button>
            <Button icon={<DownloadOutlined />} onClick={handleExportPdf}>
              {t('docs.exportPdf')}
            </Button>
          </div>
        }
      >
        {previewType && previewDoc && selectedOrder ? (
          <div className="rounded-2xl bg-slate-100 p-4">
            <DocumentPaper
              type={previewType}
              order={selectedOrder}
              docNo={previewDoc.docNo}
            />
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
