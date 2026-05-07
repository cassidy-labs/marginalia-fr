import axios from "axios";
import type { Annotation, AnnotationColor, AnnotationType } from "@/types/annotation";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080",
  withCredentials: true,
});

export type CreateAnnotationDto = {
  documentId: string;
  pageNumber: number;
  rects: Annotation["rects"];
  quoteSelector: Annotation["quoteSelector"];
  textSnapshot: string;
  type: AnnotationType;
  color: AnnotationColor;
  memo?: string;
};

export const annotationApi = {
  getByPage: (documentId: string, page: number) =>
    api
      .get<Annotation[]>("/api/annotations", { params: { documentId, page } })
      .then((r) => r.data),

  create: (dto: CreateAnnotationDto) =>
    api.post<Annotation>("/api/annotations", dto).then((r) => r.data),

  update: (id: string, memo: string) =>
    api.patch<Annotation>(`/api/annotations/${id}`, { memo }).then((r) => r.data),

  remove: (id: string) => api.delete(`/api/annotations/${id}`),
};
