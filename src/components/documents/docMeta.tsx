import {
  AuditOutlined,
  CompassOutlined,
  ContainerOutlined,
  FileDoneOutlined,
  FileTextOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import type { ReactNode } from 'react';
import type { MessageKey } from '@/i18n';
import type { DocType } from '@/types';

/** 单证类型对应的 i18n key */
export const DOC_LABEL_KEY: Record<DocType, MessageKey> = {
  ci: 'type.doc.ci',
  pl: 'type.doc.pl',
  pi: 'type.doc.pi',
  bl: 'type.doc.bl',
  co: 'type.doc.co',
  customs: 'type.doc.customs',
};

/** 单证类型的图标与英文名称（正式单证以英文出具，页面标题随语言） */
export const DOC_META: Record<DocType, { icon: ReactNode; en: string }> = {
  ci: { icon: <FileTextOutlined />, en: 'Commercial Invoice' },
  pl: { icon: <ContainerOutlined />, en: 'Packing List' },
  pi: { icon: <FileDoneOutlined />, en: 'Proforma Invoice' },
  bl: { icon: <CompassOutlined />, en: 'Bill of Lading' },
  co: { icon: <SafetyCertificateOutlined />, en: 'Certificate of Origin' },
  customs: { icon: <AuditOutlined />, en: 'Customs Declaration' },
};
