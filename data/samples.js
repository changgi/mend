/* 표본 상태 조사 대장 — 가상 기관(한빛기록원)의 가상 수치. scripts/build_samples.py 가 만든다. */
export const SAMPLE_BUSY_KO = `등록번호,명칭,재질,손상유형,면적,심도,활성,보수,이용
규2201,총무과 문서철,종이,곰팡이,35,3,Y,N,12
규2202,민원 접수 철,종이,충해,20,3,Y,N,4
규2203,공문 발송 대장,종이,산화,45,3,N,N,8
규2204,행사 사진 앨범,사진,변색,60,2,N,N,3
규2205,인물 사진 원판,사진,수침,30,3,N,N,2
규2206,현판 천,직물,찢김,15,2,N,Y,1
규2207,기증 직물 편,직물,곰팡이,25,4,N,N,0
규2208,동제 휘장,금속,산화,10,1,N,N,0
규2209,목판 인쇄본,목재,충해,40,4,Y,Y,6
규2210,도자 명패,도자,열화,5,1,N,N,0
규2211,업무 편람,종이,없음,0,0,N,N,30
규2212,수해 문서 상자,종이,수침,80,4,N,Y,15
규2213,미상 사진 묶음,사진,,,,,,
규2214,연도별 보고서,종이,변색,8,2,N,N,22
`;

export const SAMPLE_CLEAN_KO = `등록번호,명칭,재질,손상유형,면적,심도,활성,보수,이용
규2201,총무과 문서철,종이,없음,0,0,N,N,3
규2202,민원 접수 철,종이,변색,4,1,N,N,2
규2203,공문 발송 대장,종이,없음,0,0,N,N,5
규2204,행사 사진 앨범,사진,변색,8,1,N,N,1
규2205,인물 사진 원판,사진,없음,0,0,N,N,0
규2206,현판 천,직물,변색,10,1,N,N,0
규2207,기증 직물 편,직물,없음,0,0,N,N,2
규2208,동제 휘장,금속,변색,5,1,N,N,0
규2209,목판 인쇄본,목재,없음,0,0,N,N,4
규2210,도자 명패,도자,찢김,3,1,N,N,0
`;

export const SAMPLE_BUSY_EN = `id,title,material,damage,area,depth,active,repair,uses
HB-2201,General affairs file,Paper,Mould,35,3,Y,N,12
HB-2202,Request register,Paper,Pest,20,3,Y,N,4
HB-2203,Outgoing mail ledger,Paper,Acid,45,3,N,N,8
HB-2204,Event photo album,Photograph,Fade,60,2,N,N,3
HB-2205,Portrait negatives,Photograph,Water,30,3,N,N,2
HB-2206,Ceremonial cloth,Textile,Tear,15,2,N,Y,1
HB-2207,Donated textile,Textile,Mould,25,4,N,N,0
HB-2208,Bronze badge,Metal,Acid,10,1,N,N,0
HB-2209,Woodblock print,Wood,Pest,40,4,Y,Y,6
HB-2210,Ceramic plaque,Ceramic,Embrittled,5,1,N,N,0
HB-2211,Staff handbook,Paper,None,0,0,N,N,30
HB-2212,Flood-damaged box,Paper,Water,80,4,N,Y,15
HB-2213,Unidentified photographs,Photograph,,,,,,
HB-2214,Annual reports,Paper,Fade,8,2,N,N,22
`;

export const SAMPLE_CLEAN_EN = `id,title,material,damage,area,depth,active,repair,uses
HB-2201,General affairs file,Paper,None,0,0,N,N,3
HB-2202,Request register,Paper,Fade,4,1,N,N,2
HB-2203,Outgoing mail ledger,Paper,None,0,0,N,N,5
HB-2204,Event photo album,Photograph,Fade,8,1,N,N,1
HB-2205,Portrait negatives,Photograph,None,0,0,N,N,0
HB-2206,Ceremonial cloth,Textile,Fade,10,1,N,N,0
HB-2207,Donated textile,Textile,None,0,0,N,N,2
HB-2208,Bronze badge,Metal,Fade,5,1,N,N,0
HB-2209,Woodblock print,Wood,None,0,0,N,N,4
HB-2210,Ceramic plaque,Ceramic,Tear,3,1,N,N,0
`;

export function sample(lang, kind) {
  const ko = lang !== "en";
  if (kind === "clean") return ko ? SAMPLE_CLEAN_KO : SAMPLE_CLEAN_EN;
  return ko ? SAMPLE_BUSY_KO : SAMPLE_BUSY_EN;
}
