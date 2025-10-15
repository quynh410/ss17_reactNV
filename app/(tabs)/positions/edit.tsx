import { getPositionDetail, updatePositionById } from "@/apis/position.api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text } from "react-native";
import PositionForm from "../../../components/PositionForm";

export default function EditPositionScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const positionId = Number(id);

  const { data: positionResponse, isLoading } = useQuery({
    queryKey: ["positions", positionId],
    queryFn: async () => {
      const res = await getPositionDetail(positionId);
      return res.data;
    },
    enabled: Number.isFinite(positionId),
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: any) => updatePositionById(payload, positionId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["positions"] });
      queryClient.invalidateQueries({ queryKey: ["positions", positionId] });
      Alert.alert("Thành công", data?.message || "Cập nhật thành công");
      if (router.canGoBack()) router.back();
    },
    onError: (error: unknown) => {
      if (axios.isAxiosError(error)) {
        Alert.alert("Cảnh báo", error?.response?.data?.message || "Cập nhật thất bại");
      }
    },
  });

  const handleUpdatePosition = async (data: any) => {
    mutate(data);
  };

  if (isLoading || isPending) return <ActivityIndicator size="large" />;
  if (!positionResponse)
    return <Text style={styles.errorText}>Không tìm thấy vị trí.</Text>;

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <PositionForm
        onSubmit={handleUpdatePosition}
        initialValues={{
          positionName: positionResponse.positionName,
          description: positionResponse.description,
          positionStatus: positionResponse.positionStatus,
        }}
        submitButtonText="Cập nhật"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  errorText: { textAlign: "center", marginTop: 50, fontSize: 18, color: "red" },
});
