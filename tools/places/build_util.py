import re,unicodedata,math
def norm(s):
    s=unicodedata.normalize("NFKD",s.replace("đ","d").replace("Đ","D").replace("ı","i").replace("ø","o").replace("’","'"));s="".join(c for c in s if not unicodedata.combining(c)).lower()
    return re.sub(r"[^\w]+"," ",s).strip()
def km(a,b,c,d):
    r=math.pi/180;x=math.sin((c-a)*r/2)**2+math.cos(a*r)*math.cos(c*r)*math.sin((d-b)*r/2)**2;return 12742*math.asin(math.sqrt(x))
