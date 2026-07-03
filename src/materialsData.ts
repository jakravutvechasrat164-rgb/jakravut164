import { MaterialTemplate } from "./types";

export const materialTemplates: Record<string, MaterialTemplate> = {
  "เศษอาหาร / ขยะอินทรีย์": {
    name: "เศษอาหาร / ขยะอินทรีย์",
    typicalYieldRange: { min: 10, max: 25 }, // e.g. composting yield
    typicalRecoveryRate: { min: 60, max: 90 },
    sustainabilityTips: "สามารถนำไปหมักทำปุ๋ยอินทรีย์ ผลิตก๊าซชีวภาพ (Biogas) หรือแปรรูปเป็นอาหารสัตว์คุณภาพสูงได้เพื่อลดคาร์บอนฟุตพริ้นท์",
    commonUses: "ทำปุ๋ยหมัก, ก๊าซชีวภาพ, สารปรับปรุงดิน, อาหารสัตว์"
  },
  "ขยะพลาสติก (PET/HDPE/PP)": {
    name: "ขยะพลาสติก (PET/HDPE/PP)",
    typicalYieldRange: { min: 70, max: 85 }, // pelletizing yield
    typicalRecoveryRate: { min: 50, max: 80 },
    sustainabilityTips: "แยกประเภทพลาสติกให้ละเอียดเพื่อป้องกันการปนเปื้อน ซึ่งจะช่วยเพิ่มมูลค่าค่ายิลด์ของพลาสติกรีไซเคิลอย่างมาก",
    commonUses: "เม็ดพลาสติกรีไซเคิล (rPET), เส้นใยสิ่งทอ, บรรจุภัณฑ์รักษ์โลก"
  },
  "เศษโลหะ (เหล็ก/อลูมิเนียม/ทองแดง)": {
    name: "เศษโลหะ (เหล็ก/อลูมิเนียม/ทองแดง)",
    typicalYieldRange: { min: 85, max: 98 }, // melting/smelting yield
    typicalRecoveryRate: { min: 80, max: 95 },
    sustainabilityTips: "หลอมละลายเศษโลหะใช้พลังงานน้อยกว่าการทำเหมืองแร่ใหม่ถึง 95% ถือเป็นระบบหมุนเวียนที่ยั่งยืนสูงมาก",
    commonUses: "ชิ้นส่วนอุตสาหกรรม, โครงสร้างเหล็ก, สายไฟ, กระป๋องอลูมิเนียมใหม่"
  },
  "ขยะอิเล็กทรอนิกส์ (E-Waste)": {
    name: "ขยะอิเล็กทรอนิกส์ (E-Waste)",
    typicalYieldRange: { min: 5, max: 15 }, // precious metals recovery yield
    typicalRecoveryRate: { min: 30, max: 60 },
    sustainabilityTips: "มีโลหะมีค่า เช่น ทองคำ เงิน ทองแดง ผสมอยู่ การถอดแยกชิ้นส่วนอย่างถูกต้องจะช่วยดึงแร่ออกมาหมุนเวียนได้มากที่สุดและลดสารพิษสะสม",
    commonUses: "สกัดโลหะมีค่า, ชิ้นส่วนแผงวงจรประกอบใหม่"
  },
  "สารเคมี / ตัวทำละลาย (Solvents)": {
    name: "สารเคมี / ตัวทำละลาย (Solvents)",
    typicalYieldRange: { min: 60, max: 90 }, // distillation recovery yield
    typicalRecoveryRate: { min: 70, max: 95 },
    sustainabilityTips: "การกลั่นลำดับส่วน (Distillation) ตัวทำละลายใช้แล้วในโรงงานจะช่วยลดค่าสารเคมีดิบและค่ากำจัดสารอันตรายได้มหาศาล",
    commonUses: "สารทำความสะอาดอุตสาหกรรม, ตัวทำละลายรีไซเคิล, สี/กาวสูตรน้ำ"
  },
  "น้ำเสีย / ตะกอนน้ำเสีย (Sludge)": {
    name: "น้ำเสีย / ตะกอนน้ำเสีย (Sludge)",
    typicalYieldRange: { min: 2, max: 8 }, // solid organic recovery yield
    typicalRecoveryRate: { min: 40, max: 70 },
    sustainabilityTips: "กรองและตกตะกอนเพื่อนำตะกอนอินทรีย์ไปอบแห้งทำปุ๋ยบำรุงพืช หรือนำน้ำที่บำบัดแล้วกลับไปใช้ในกระบวนการหล่อเย็น",
    commonUses: "น้ำรีไซเคิลอุตสาหกรรม, เชื้อเพลิงแข็ง (Refuse Derived Fuel - RDF)"
  },
  "ขยะเกษตร (ชานอ้อย/แกลบ/ฟางข้าว)": {
    name: "ขยะเกษตร (ชานอ้อย/แกลบ/ฟางข้าว)",
    typicalYieldRange: { min: 30, max: 60 }, // biomass transformation yield
    typicalRecoveryRate: { min: 75, max: 95 },
    sustainabilityTips: "แปรรูปเป็นพลังงานชีวมวล (Biomass) หรือสกัดสารเคมีชีวภาพมูลค่าสูง (Bio-based chemicals) เพื่อยกระดับสู่เศรษฐกิจหมุนเวียน",
    commonUses: "เม็ดพลังงานชีวมวล, บรรจุภัณฑ์ย่อยสลายได้, ถ่านกัมมันต์ (Activated Carbon)"
  }
};
