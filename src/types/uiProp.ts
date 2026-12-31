import { ReactElement, ReactNode } from "react";
import { Note } from "./note";
import { Href } from "expo-router";
import { TextInputProps, ViewStyle } from "react-native";

export type LegalScreenProps = {
  title: string;
  heading: string;
  intro: string;
  footerNote: string;
  children: React.ReactNode;
};
export type TabBarProps = {
  state: {
    index: number;
    routes: { name: string }[];
  };
};

export type PhotoGridProps = {
  notes: Note[];
  header: ReactElement;
  empty: ReactElement;
  bottomPadding: number;
};
export type PhotoTileProps = {
  note: Note;
  height: number;
  onPress: () => void;
  displayNumber: number;
};

export type BottomSheetProps = {
  visible: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
};

export type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
};

export type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void | Promise<void>;
  dismissOnBackdrop: boolean;
};

export type EmptyIllustrationProps = {
  size?: number;
  scheme: "light" | "dark";
};

export type ErrorCardProps = {
  visible: boolean;
  message: string;
  title?: string;
  redirectTo?: Href;
  actionLabel?: string;
  onClose: () => void;
};

export type IconButtonProps = {
  children: ReactNode;
  onPress: () => void;
  label: string;
  overlay?: boolean;
  className?: string;
  style?: ViewStyle;
};

export type LoaderProps = {
  message?: string;
  overlay?: boolean;
  className?: string;
};

export type FieldProps = TextInputProps & {
  label: string;
};

type PermissionType = "camera" | "gallery" | "save-photo";

export type PermissionRequiredProps = {
  type: PermissionType;
  canAskAgain: boolean;
  onAllow: () => void;
  onClose: () => void;
};

export type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  className?: string;
};

export type ScreenProps = {
  children: ReactNode;
  className?: string;
};

export type SearchFieldProps = Pick<
  TextInputProps,
  "autoFocus" | "onChangeText" | "value"
> & {
  className?: string;
};

export type SecondaryButtonProps = {
  label: string;
  onPress: () => void;
  danger?: boolean;
  className?: string;
};

type Segment<T extends string> = {
  value: T;
  label: string;
};

export type SegmentedControlProps<T extends string> = {
  segments: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
};

export type SnapNoteMarkProps = {
  size?: number;
  cutout: string;
};

export type SwitchProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label: string;
};

export type TextAreaProps = TextInputProps & {
  label: string;
};

export type ToastType = "success" | "error" | "info";
type ToastItem = { id: number; message: string; type: ToastType };

export type ToastState = {
  toast: ToastItem | null;
  show: (message: string, type?: ToastType) => void;
  hide: () => void;
};

export type SyncResult = "already_synced" | "synced" | "failed" | "skipped";

export type SaveResult =
  | { status: "success" }
  | { status: "permission-denied"; canAskAgain: boolean }
  | { status: "error" };

export type LibraryHeaderProps = {
  theme: string;
  count: number;
  filter: string | null;
  onFilterChange: (filter: string) => void;
};

export type LibraryEmptyProps = {
  loading: boolean;
  filter: string | null;
  theme: string;
};
