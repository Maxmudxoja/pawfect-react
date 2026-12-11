// GROOMER SERVICE: groomer'lar va ularning ish jadvali (/groomer/all). Login shart emas.
import api from "./api";
import { Groomer } from "../../lib/types/service";

class GroomerService {
  // GET /groomer/all — faqat ACTIVE groomer'lar (workDays, workStart, workEnd bilan).
  public async getGroomers(): Promise<Groomer[]> {
    try {
      const result = await api.get<Groomer[]>("/groomer/all");
      return result.data;
    } catch (err) {
      console.log("Error, getGroomers: ", err);
      throw err;
    }
  }
}

export default GroomerService;
