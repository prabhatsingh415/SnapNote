import { useLocalSearchParams, useRouter } from "expo-router";
import {
  AppState,
  Image,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  View,
  Platform,
} from "react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library/legacy";
import {
  Screen,
  IconButton,
  Field,
  TextArea,
  PrimaryButton,
  Loader,
  ErrorCard,
  PermissionRequired,
} from "../../src/components/ui";
import { useNotes } from "../../src/db/useNotes";
import { saveImagePermanently, saveToGallery } from "../../src/utils";
import { noteSchema } from "../../src/validation/noteValidation";
import ImageCompressor from "../../src/components/camera/ImageCompressor";
import useSettingsStore from "../../src/store/settingsStore";
import { toast } from "../../src/store/toastStore";
import useAuthStore from "../../src/store/AuthStore";

export default function NewNote() {
  const { imageUri, noteId } = useLocalSearchParams<{
    imageUri?: string;
    noteId?: string;
  }>();
  const router = useRouter();
  const { createNote, getNoteById, updateNote } = useNotes();
  const user = useAuthStore((state) => state.user);

  const editNoteId = Array.isArray(noteId) ? noteId[0] : noteId;
  const isEditing = Boolean(editNoteId);

  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [titleError, setTitleError] = useState<string>("");
  const [descriptionError, setDescriptionError] = useState<string>("");
  const [loadError, setLoadError] = useState<string>("");
  const [changePhotoError, setChangePhotoError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isLoadingEdit, setIsLoadingEdit] = useState<boolean>(isEditing);
  const [savePermission, setSavePermission] = useState<{
    canAskAgain: boolean;
    uri: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const saveInFlight = useRef(false);

  const openedSaveSettings = useRef(false);

  const [photo, setPhoto] = useState(
    Array.isArray(imageUri) ? imageUri[0] ?? "" : imageUri ?? ""
  );

  useEffect(() => {
    if (!editNoteId) return;

    let active = true;
    const loadNote = async () => {
      try {
        if (!user?.id) {
          setLoadError("Login first to get the note");
          return;
        }

        const note = await getNoteById(editNoteId, user.id);
        if (!active) return;
        if (!note) {
          setLoadError("Note not found.");
          return;
        }

        setTitle(note.title);
        setDescription(note.description ?? "");
        setPhoto(note.imageUri ?? "");
      } catch {
        if (active) {
          setLoadError(
            "Failed to load the note for editing. Please try again."
          );
        }
      } finally {
        if (active) setIsLoadingEdit(false);
      }
    };

    void loadNote();

    return () => {
      active = false;
    };
  }, [editNoteId, getNoteById, user?.id]);

  //Save separate copy to phone gallery
  const handleGallerySave = useCallback(async (uri: string) => {
    const { saveToGallery: enabled } = useSettingsStore.getState();

    if (!enabled || !uri) return;

    if (saveInFlight.current) return;

    saveInFlight.current = true;
    setIsSaving(true);

    try {
      const result = await saveToGallery(uri);

      if (result.status === "permission-denied") {
        setSavePermission({
          canAskAgain: result.canAskAgain,
          uri,
        });
        return;
      }

      if (result.status === "error") {
        toast.info("Note saved, but gallery export failed.");
        return;
      }

      setSavePermission(null);
    } catch {
      toast.info("Note saved, but gallery export failed.");
    } finally {
      saveInFlight.current = false;
      setIsSaving(false);
    }
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      async (nextAppState) => {
        if (
          nextAppState !== "active" ||
          !openedSaveSettings.current ||
          !savePermission
        ) {
          return;
        }

        openedSaveSettings.current = false;

        try {
          const permission = await MediaLibrary.getPermissionsAsync(false, [
            "photo",
          ]);

          if (!permission.granted) return;

          await handleGallerySave(savePermission.uri);
          router.replace("/(tabs)");
        } catch {
          toast.info("Note saved, but gallery export failed.");

          setSavePermission(null);
          router.replace("/(tabs)");
        }
      }
    );

    return () => subscription.remove();
  }, [savePermission, handleGallerySave, router]);

  const changePhoto = async () => {
    try {
      const selected = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
      });

      if (selected.canceled) return;

      const compressed = await ImageCompressor(selected.assets[0].uri);
      const permanentUri = await saveImagePermanently(compressed);

      setPhoto(permanentUri);
    } catch {
      setChangePhotoError("Failed to change the photo. Please try again.");
    }
  };

  const save = async () => {
    if (!user?.id) {
      setSaveError("Please login to save notes.");
      return;
    }

    const result = noteSchema.safeParse({
      title,
      description,
    });

    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;

      setTitleError(errors.title?.[0] ?? "");
      setDescriptionError(errors.description?.[0] ?? "");
      return;
    }

    setTitleError("");
    setDescriptionError("");

    const updatedNote = {
      userId: user.id,
      title: result.data.title,
      description: result.data.description ?? "",
      imageUri: photo || undefined,
    };

    try {
      if (editNoteId) {
        await updateNote(editNoteId, updatedNote);
        router.back();
      } else {
        await createNote({
          ...updatedNote,
          imageUri: photo,
          userId: user.id,
        });

        await handleGallerySave(photo);

        router.replace("/(tabs)");
      }
    } catch {
      setSaveError("Failed to save the note. Please try again.");
    }
  };

  if (isLoadingEdit || loadError || changePhotoError || saveError) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center px-5">
          {isLoadingEdit ? (
            <Loader message="Loading your note for editing..." overlay />
          ) : (
            <ErrorCard
              visible={!!loadError || !!changePhotoError || !!saveError}
              message={loadError || changePhotoError || saveError || ""}
              redirectTo="/(tabs)"
              onClose={() => {
                setLoadError("");
                setChangePhotoError(null);
                setSaveError(null);
              }}
            />
          )}
        </View>
      </Screen>
    );
  }

  if (savePermission) {
    return (
      <PermissionRequired
        type="save-photo"
        canAskAgain={savePermission.canAskAgain}
        onAllow={() => handleGallerySave(savePermission.uri)}
        onClose={() => setSavePermission(null)}
      />
    );
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        className="flex-1"
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        <View className="h-[44px] flex-row items-center justify-between px-5 ">
          <IconButton label="Close new note" onPress={() => router.back()}>
            <X
              size={24}
              strokeWidth={1.9}
              className="text-light-fg dark:text-dark-fg"
            />
          </IconButton>
          <Text className="font-bricolage-bold text-[17px] text-light-fg dark:text-dark-fg">
            {isEditing ? "Edit note" : "New note"}
          </Text>
          <View className="h-[44px] w-[44px]" />
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          className="px-5 pt-[25px]"
          contentContainerStyle={{
            paddingBottom: 180,
            flexGrow: 1,
          }}
        >
          <View className="h-[240px] overflow-hidden rounded-[24px] bg-light-card dark:bg-dark-card">
            {photo ? (
              <Image
                source={{ uri: photo }}
                resizeMode="cover"
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  bottom: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                }}
              />
            ) : null}

            <Pressable
              onPress={changePhoto}
              accessibilityRole="button"
              accessibilityLabel={photo ? "Change photo" : "Choose photo"}
              className={
                photo
                  ? "absolute bottom-4 right-4 h-[44px] items-center justify-center rounded-full bg-accent px-4"
                  : "absolute bottom-4 right-4 h-[44px]"
              }
            >
              {photo ? (
                <Text className="font-bricolage-bold text-[16px] text-accent-ink">
                  Change photo
                </Text>
              ) : null}
            </Pressable>
          </View>
          <View className="mt-[18px]">
            <Field
              label="Title *"
              value={title}
              onChangeText={(value) => {
                setTitle(value);
                if (titleError) setTitleError("");
              }}
            />
            {titleError ? (
              <Text className="mt-1 text-sm text-red-500">{titleError}</Text>
            ) : null}
          </View>
          <View className="mt-[18px]">
            <TextArea
              label="Description (Optional)"
              value={description}
              onChangeText={(value) => {
                setDescription(value);
                if (descriptionError) setDescriptionError("");
              }}
            />
            {descriptionError ? (
              <Text className="mt-1 text-sm text-red-500">
                {descriptionError}
              </Text>
            ) : null}
          </View>
        </ScrollView>
        <PrimaryButton
          disabled={isSaving}
          label={
            isSaving ? "Saving..." : isEditing ? "Save changes" : "Save note"
          }
          onPress={save}
          className="absolute bottom-[90px] left-5 right-5"
        />
      </KeyboardAvoidingView>
    </Screen>
  );
}
