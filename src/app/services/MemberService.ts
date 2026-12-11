// MEMBER SERVICE: /member/* endpoint'lari. Token bilan ishlamaydi — cookie'ni brauzer o'zi yuboradi (api.ts).
// Member ma'lumoti localStorage'ga yozilmaydi: login holatining yagona manbai — GET /member/detail.
import api from "./api";
import {
  LoginInput,
  Member,
  MemberInput,
  MemberUpdateInput,
} from "../../lib/types/member";

class MemberService {
  // GET /member/top-users — eng ko'p ballga ega userlar (login shart emas).
  public async getTopUsers(): Promise<Member[]> {
    try {
      const result = await api.get<Member[]>("/member/top-users");
      return result.data;
    } catch (err) {
      console.log("Error, getTopUsers: ", err);
      throw err;
    }
  }

  // GET /member/restaurant — salon (SHOP) ochiq profili. Nomi F3 da getShop ga o'zgaradi.
  // GET /member/restaurant — salon (SHOP) ma'lumoti; endpoint nomi backend'da hali Burak'dan qolgan.
  public async getShop(): Promise<Member> {
    try {
      const result = await api.get<Member>("/member/restaurant");
      return result.data;
    } catch (err) {
      console.log("Error, getShop: ", err);
      throw err;
    }
  }

  // GET /member/detail — 200: login bo'lgan member, 401: login yo'q (xato sifatida tashlanadi).
  public async getMemberDetail(): Promise<Member> {
    try {
      const result = await api.get<Member>("/member/detail");
      return result.data;
    } catch (err) {
      console.log("Error, getMemberDetail: ", err);
      throw err;
    }
  }

  // POST /member/signup — server cookie'ni o'rnatadi va { member } qaytaradi (token body'da yo'q).
  public async signup(input: MemberInput): Promise<Member> {
    try {
      const result = await api.post<{ member: Member }>("/member/signup", input);
      return result.data.member;
    } catch (err) {
      console.log("Error, signup: ", err);
      throw err;
    }
  }

  // POST /member/login — server cookie'ni o'rnatadi va { member } qaytaradi.
  public async login(input: LoginInput): Promise<Member> {
    try {
      const result = await api.post<{ member: Member }>("/member/login", input);
      return result.data.member;
    } catch (err) {
      console.log("Error, login: ", err);
      throw err;
    }
  }

  // POST /member/logout — server cookie'ni o'chiradi.
  public async logout(): Promise<void> {
    try {
      await api.post("/member/logout");
    } catch (err) {
      console.log("Error, logout: ", err);
      throw err;
    }
  }

  // POST /member/update (multipart). Faqat berilgan maydonlar yuboriladi; rasm — faqat yangi fayl tanlangan bo'lsa.
  public async updateMember(input: MemberUpdateInput): Promise<Member> {
    try {
      const formData = new FormData();
      const fields = [
        "memberNick",
        "memberPhone",
        "memberAddress",
        "memberDesc",
      ] as const;
      for (const field of fields) {
        const value = input[field];
        if (value !== undefined) formData.append(field, value);
      }
      if (input.memberImage) formData.append("memberImage", input.memberImage);

      const result = await api.post<Member>("/member/update", formData);
      return result.data;
    } catch (err) {
      console.log("Error, updateMember: ", err);
      throw err;
    }
  }
}

export default MemberService;
