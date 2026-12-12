// Xizmat va groomer enum'lari — backend src/libs/enums/service_enum.ts bilan bir xil.

export enum ServiceStatus {
  ACTIVE = "ACTIVE",
  PAUSE = "PAUSE",
  DELETE = "DELETE",
}

export enum ServiceCategory {
  GROOMING = "GROOMING", // 전체 미용
  BATH = "BATH", //         목욕
  CARE = "CARE", //         tirnoq, quloq, tish
}

export enum GroomerStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
}
