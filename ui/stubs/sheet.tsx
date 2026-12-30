import { View } from 'react-native';
import { Text } from 'app/src/components/Text';
import { space } from 'app/src/theme';
import { Sheet } from '../dialog';
/** The app's bottom sheet, as the page's dialog. */
export const BottomSheet = ({ visible, onClose, title, children }: any) => (visible ? <Sheet label={title} onClose={onClose}><View style={{ gap: space[16] }}><Text variant="Title/M">{title}</Text>{children}</View></Sheet> : null);
export const ReportSheet = () => null;
