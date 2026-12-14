// Frontera del feature con el backend: todo acceso a Server Actions pasa por aquí.
export { logoutAction as logout } from "@/server/presentation/actions/auth-actions";
export {
  deleteRemateAction,
  setDestacadoAction,
  updateRemateAction,
  createRemateAction,
} from "@/server/presentation/actions/remate-actions";
export {
  createVentaAction,
  deleteVentaAction,
  updateVentaAction,
} from "@/server/presentation/actions/venta-actions";
export { deleteOrphanImagesAction } from "@/server/presentation/actions/image-actions";
export { createImageUploadsAction } from "@/server/presentation/actions/upload-actions";
export {
  deleteResenaAction,
  updateResenaAction,
} from "@/server/presentation/actions/resena-actions";
export { setContactRequestReadAction } from "@/server/presentation/actions/contact-actions";
export { setUserStatusAction } from "@/server/presentation/actions/user-actions";
