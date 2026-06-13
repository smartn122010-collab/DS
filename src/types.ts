export type DocumentCategory =
  | 'Aadhaar'
  | 'Community'
  | 'Marksheet'
  | 'License'
  | 'Birth Cert.'
  | 'Banking'
  | 'Photos'
  | 'Others';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  pinCode?: string | null; // 4 or 6 digit lock code
  theme: 'light' | 'dark';
  driveBackupEnabled: boolean;
  createdAt: string; // ISO String
  updatedAt: string; // ISO String
}

export interface DocumentItem {
  id: string;
  userId: string;
  personName: string;
  documentType: DocumentCategory;
  documentName: string;
  fileData: string; // Base64 data-url or source
  fileSize: string; // "1.2 MB", etc.
  notes?: string;
  brightness: number;  // 100 is default
  contrast: number;    // 100 is default
  rotation: number;    // 0 is default
  filterName: string;  // 'original', 'grayscale', '4k', 'monoCode', etc.
  createdAt: string;   // ISO String
  updatedAt: string;   // ISO String
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}
