import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import useSettingsStore from "../../store/settingsStore";
import { PhotoQuality } from "../../types/settings";

const qualityMap: Record<PhotoQuality, { width: number; compress: number }> = {
  low: { width: 800, compress: 0.5 },
  medium: { width: 1200, compress: 0.7 },
  high: { width: 2000, compress: 0.9 },
};

const ImageCompressor = async (uri: string) => {
  const { photoQuality, compressPhotos } = useSettingsStore.getState();

  if (!compressPhotos) return uri;

  const { width, compress } = qualityMap[photoQuality];

  const context = ImageManipulator.manipulate(uri);
  context.resize({ width });

  const rendered = await context.renderAsync();
  const result = await rendered.saveAsync({
    compress,
    format: SaveFormat.JPEG,
  });

  context.release();
  rendered.release();

  return result.uri;
};

export default ImageCompressor;
