// SERVICE SERVICE: grooming xizmatlari (/service/*). Login shart emas.
import api from "./api";
import { Service, ServiceInquiry } from "../../lib/types/service";

class ServiceService {
  // GET /service/all — faqat ACTIVE xizmatlar, ixtiyoriy serviceCategory filtri.
  public async getServices(input: ServiceInquiry = {}): Promise<Service[]> {
    try {
      const result = await api.get<Service[]>("/service/all", { params: input });
      return result.data;
    } catch (err) {
      console.log("Error, getServices: ", err);
      throw err;
    }
  }

  // GET /service/:id — bitta ACTIVE xizmat (login bo'lsa backend ko'rishni yozadi).
  public async getService(serviceId: string): Promise<Service> {
    try {
      const result = await api.get<Service>(`/service/${encodeURIComponent(serviceId)}`);
      return result.data;
    } catch (err) {
      console.log("Error, getService: ", err);
      throw err;
    }
  }
}

export default ServiceService;
