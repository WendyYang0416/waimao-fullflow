import type { ReactNode } from 'react';
import { DOC_META } from '@/components/documents/docMeta';
import { useAppStore } from '@/store/useAppStore';
import type { DocType, Order } from '@/types';
import { countryName } from '@/utils/country';
import { formatCurrency, formatDate } from '@/utils/format';

interface DocumentPaperProps {
  type: DocType;
  order: Order;
  docNo?: string;
  /** 用户自行填写的字段（除抬头、地址、商品信息外均可覆写） */
  overrides?: DocOverrides;
}

/** 单证可编辑字段：未提供时回退到订单/默认值 */
export interface DocOverrides {
  incoterm?: string;
  portOfLoading?: string;
  portOfDischarge?: string;
  etd?: string;
  vessel?: string;
  containerNo?: string;
  paymentTerms?: string;
  bankDetails?: string;
  declaration?: string;
  remarks?: string;
}

const cartonsOf = (qty: number) => Math.ceil(qty / 24);
const netWeightOf = (qty: number) => Math.round(qty * 0.35 * 100) / 100;
const grossWeightOf = (netWeight: number) => Math.round(netWeight * 1.12 * 100) / 100;

const Field = ({ label, value }: { label: string; value: ReactNode }) => (
  <div>
    <div className="text-[9px] font-medium uppercase tracking-[0.08em] text-slate-500">{label}</div>
    <div className="mt-0.5 leading-[1.5]">{value}</div>
  </div>
);

/**
 * 单证纸张预览
 * 正式外贸单证统一以英文出具，故模板文案固定英文；货币、数量、金额来自订单数据。
 */
export default function DocumentPaper({ type, order, docNo, overrides }: DocumentPaperProps) {
  const company = useAppStore((state) => state.company);
  // 兼容旧版本持久化数据（无 addressEn）
  const companyAddressEn = company.addressEn || company.address;
  const currency = order.currency;
  const title = DOC_META[type].en;
  const today = formatDate(new Date().toISOString().slice(0, 10));
  const itemCount = order.items.length;

  // 可编辑字段：用户填写则优先，否则用订单/默认值
  const incoterm = overrides?.incoterm || order.incoterm;
  const portOfLoading = overrides?.portOfLoading || 'Ningbo, China';
  const portOfDischarge = overrides?.portOfDischarge || order.destinationPort;
  const etd = overrides?.etd || formatDate(order.etd);
  const vessel = overrides?.vessel || 'MSC ARIES V.245E';
  const containerNo = overrides?.containerNo || 'MSCU 4521 8890 · 40HQ';
  const paymentTerms = overrides?.paymentTerms || '30% T/T in advance, 70% against copy of B/L.';
  const bankDetails =
    overrides?.bankDetails ||
    'Bank of China, Ningbo Branch\nSWIFT: BKCHCNBJ950 · A/C: 3901 5588 0012 345';
  const declaration =
    overrides?.declaration ||
    'We hereby certify that the information stated in this invoice is true and correct and that the goods are of Chinese origin.';
  const remarks =
    overrides?.remarks ||
    'This proforma invoice is valid for 30 days from the date of issue.\nPayment: 30% T/T deposit, balance before shipment.\nLead time: 25–30 days after deposit received.';

  const table = (head: string[], rows: ReactNode[][]) => (
    <table className="mt-3 w-full border-collapse text-[11px]">
      <thead>
        <tr>
          {head.map((cell) => (
            <th
              key={cell}
              className="border-y border-slate-300 bg-slate-50 px-2 py-1.5 text-start font-semibold text-slate-700"
            >
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, cellIndex) => (
              <td key={cellIndex} className="border-b border-slate-200 px-2 py-1.5 align-top">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  const renderTable = () => {
    if (type === 'pl') {
      return table(
        ['No.', 'Description of Goods', 'Qty', 'Cartons', 'N.W. (kg)', 'G.W. (kg)'],
        order.items.map((item, index) => {
          const net = netWeightOf(item.quantity);
          return [
            index + 1,
            item.productNameEn,
            `${item.quantity}`,
            cartonsOf(item.quantity),
            net.toFixed(2),
            grossWeightOf(net).toFixed(2),
          ];
        }),
      );
    }

    if (type === 'co') {
      return table(
        ['No.', 'Description of Goods', 'HS Code', 'Qty', 'Origin'],
        order.items.map((item, index) => [
          index + 1,
          item.productNameEn,
          '—',
          `${item.quantity}`,
          'CHINA',
        ]),
      );
    }

    if (type === 'customs') {
      return table(
        ['No.', 'HS Code', 'Description', 'Qty', 'FOB Amount'],
        order.items.map((item, index) => [
          index + 1,
          '—',
          item.productNameEn,
          `${item.quantity}`,
          formatCurrency(item.amount, currency, 'en-US'),
        ]),
      );
    }

    return table(
      ['No.', 'Description of Goods', 'Qty', 'Unit Price', 'Amount'],
      order.items.map((item, index) => [
        index + 1,
        item.productNameEn,
        `${item.quantity}`,
        formatCurrency(item.unitPrice, currency, 'en-US'),
        formatCurrency(item.amount, currency, 'en-US'),
      ]),
    );
  };

  const totalCartons = order.items.reduce((sum, item) => sum + cartonsOf(item.quantity), 0);
  const totalNet = order.items.reduce((sum, item) => sum + netWeightOf(item.quantity), 0);
  const totalGross = grossWeightOf(totalNet);

  const renderTotals = () => {
    if (type === 'pl') {
      return (
        <div className="mt-3 flex justify-end">
          <div className="w-[300px] text-[11px]">
            <div className="flex justify-between border-b border-slate-200 py-1">
              <span className="text-slate-500">Total cartons</span>
              <span>{totalCartons}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 py-1">
              <span className="text-slate-500">Total N.W.</span>
              <span>{totalNet.toFixed(2)} kg</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Total G.W.</span>
              <span>{totalGross.toFixed(2)} kg</span>
            </div>
          </div>
        </div>
      );
    }

    if (type === 'bl') return null;

    return (
      <div className="mt-3 flex justify-end">
        <div className="w-[300px] text-[11px]">
          <div className="flex justify-between border-b border-slate-200 py-1">
            <span className="text-slate-500">Total ({itemCount} items)</span>
            <span className="font-semibold">{formatCurrency(order.totalAmount, currency, 'en-US')}</span>
          </div>
          {type === 'customs' ? (
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Terms</span>
              <span>{order.incoterm}</span>
            </div>
          ) : (
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Total payable</span>
              <span className="font-semibold">
                {formatCurrency(order.totalAmount, currency, 'en-US')}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderNotes = () => {
    if (type === 'ci') {
      return (
        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-200 pt-3 text-[10.5px] text-slate-600">
          <div>
            <div className="font-semibold text-slate-700">Payment Terms</div>
            <div style={{ whiteSpace: 'pre-line' }}>{paymentTerms}</div>
            <div className="mt-2 font-semibold text-slate-700">Bank Details</div>
            <div style={{ whiteSpace: 'pre-line' }}>{bankDetails}</div>
          </div>
          <div>
            <div className="font-semibold text-slate-700">Declaration</div>
            <div>{declaration}</div>
          </div>
        </div>
      );
    }

    if (type === 'pi') {
      return (
        <div className="mt-4 border-t border-slate-200 pt-3 text-[10.5px] text-slate-600">
          <div className="font-semibold text-slate-700">Remarks</div>
          <div style={{ whiteSpace: 'pre-line' }}>{remarks}</div>
        </div>
      );
    }

    if (type === 'bl') {
      return (
        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-200 pt-3 text-[10.5px] text-slate-600">
          <div>
            <div className="font-semibold text-slate-700">Freight & Charges</div>
            <div>FREIGHT PREPAID</div>
            <div className="mt-2 font-semibold text-slate-700">No. of Original B/L</div>
            <div>THREE (3)</div>
          </div>
          <div>
            <div className="font-semibold text-slate-700">Notify Party</div>
            <div>
              {order.customerName}, {countryName(order.country, 'en-US')}
            </div>
            <div className="mt-2 font-semibold text-slate-700">Place of Issue</div>
            <div>NINGBO, CHINA · {today}</div>
          </div>
        </div>
      );
    }

    if (type === 'co') {
      return (
        <div className="mt-4 border-t border-slate-200 pt-3 text-[10.5px] text-slate-600">
          <div className="font-semibold text-slate-700">Declaration by the Exporter</div>
          <div>
            The undersigned hereby declares that the above details and statements are correct, that
            all the goods were produced in CHINA and that they comply with the origin requirements
            specified for the goods exported to {countryName(order.country, 'en-US')}.
          </div>
        </div>
      );
    }

    return (
      <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-200 pt-3 text-[10.5px] text-slate-600">
        <div>
          <div className="font-semibold text-slate-700">Declaration Elements</div>
          <div>Trade mode: General trade · Currency: {currency}</div>
          <div>Country of origin: CHINA · Destination: {portOfDischarge}</div>
        </div>
        <div>
          <div className="font-semibold text-slate-700">Supervision Mode</div>
          <div>0110 · General trade</div>
          <div>Declared by {company.nameEn}</div>
        </div>
      </div>
    );
  };

  return (
    <article
      dir="ltr"
      className="doc-print-area mx-auto w-full max-w-[760px] bg-white px-8 py-7 text-left text-[11.5px] leading-[1.55] text-slate-900 shadow-sm"
    >
      <header className="flex items-start justify-between gap-6 border-b-2 border-slate-800 pb-3">
        <div>
          <div className="text-[15px] font-bold uppercase tracking-wide">{company.nameEn}</div>
          <div className="mt-1 text-[10.5px] text-slate-600">{companyAddressEn}</div>
          <div className="text-[10.5px] text-slate-600">
            Tel: {company.phone} · Email: {company.email}
          </div>
        </div>
        <div className="text-end">
          <div className="text-[14px] font-bold uppercase tracking-wide">{title}</div>
          <div className="mt-1 text-[10.5px] text-slate-600">No. {docNo ?? '—'}</div>
          <div className="text-[10.5px] text-slate-600">Date: {today}</div>
        </div>
      </header>

      <div className="mt-4 grid grid-cols-2 gap-5">
        <Field
          label={type === 'bl' ? 'Shipper' : 'Exporter'}
          value={
            <>
              {company.nameEn}
              <br />
              {companyAddressEn}
              <br />
              Tax No. {company.taxNo}
            </>
          }
        />
        <Field
          label={type === 'bl' ? 'Consignee' : 'Buyer'}
          value={
            <>
              {order.customerName}
              <br />
              {countryName(order.country, 'en-US')}
              <br />
              Order No. {order.orderNo}
            </>
          }
        />
      </div>

      <div className="mt-4 grid grid-cols-4 gap-4 border-y border-slate-200 py-3">
        <Field label="Incoterm" value={incoterm} />
        <Field label="Port of loading" value={portOfLoading} />
        <Field label="Port of discharge" value={portOfDischarge} />
        <Field label="ETD" value={etd} />
      </div>

      {type === 'bl' ? (
        <div className="mt-3 grid grid-cols-3 gap-4">
          <Field label="Vessel / Voyage" value={vessel} />
          <Field label="Container No." value={containerNo} />
          <Field label="B/L No." value={docNo ?? '—'} />
        </div>
      ) : null}

      {type === 'bl'
        ? table(
            ['Marks & Numbers', 'Description of Goods', 'Qty', 'Gross Weight'],
            order.items.map((item, index) => [
              `YH/${order.orderNo}/${index + 1}`,
              item.productNameEn,
              `${item.quantity}`,
              `${grossWeightOf(netWeightOf(item.quantity)).toFixed(2)} kg`,
            ]),
          )
        : renderTable()}

      {renderTotals()}
      {renderNotes()}

      <div className="mt-8 grid grid-cols-2 gap-8 text-[10px] text-slate-500">
        <div>
          <div className="mb-8">Authorized signature / Company stamp</div>
          <div className="border-t border-slate-300 pt-1">{company.nameEn}</div>
        </div>
        <div>
          <div className="mb-8">Date</div>
          <div className="border-t border-slate-300 pt-1">{today}</div>
        </div>
      </div>
    </article>
  );
}
