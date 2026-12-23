#include <strings.h>
#include <dirent.h>
#define ROOT "/data/homebrew/backports"
#define MAXPAKS 256
struct archive {char path[768],rel[480];long long size;};
static struct archive files[MAXPAKS];
static int nf,iostore,blocked,budget,limited;
static char title[10],OUT[600],PART[640];
static int title_ok(const char *p){
 if(strncmp(p,"PPSA",4))return 0;
 for(int i=4;i<9;i++)if(p[i]<'0'||p[i]>'9')return 0;
 return 1;
}
static int safe(const char *s){
 if(!*s||s[0]=='.')return 0;
 for(;*s;s++)if(!((*s>='A'&&*s<='Z')||(*s>='a'&&*s<='z')||(*s>='0'&&*s<='9')||strchr("-_. ()",*s)))return 0;
 return 1;
}
static const char *roots[]={"/mnt/sandbox","/mnt/sandbox/pfsmnt","/user/patch","/user/app","/mnt/shadowmnt","/data/homebrew","/mnt/ext0/user/app","/mnt/ext1/user/app","/mnt/ext2/user/app","/mnt/ext3/user/app","/mnt/usb0","/mnt/usb1","/mnt/usb2","/mnt/usb3","/mnt/usb4","/data/lokix/girdi","/user/appmeta"};
static int match(const char *s,int k){
 if(!title_ok(s))return 0;
 s+=9;
 if(k>1)return !*s;
 if(!k){if(*s!='-'&&*s!='_')return 0;s++;}
 else if(!strncmp(s,"-app",4))s+=4;
 else if(!strncmp(s,"-patch",6))s+=6;
 else if(!strncmp(s,"-nest",5))s+=5;
 else return 0;
 if(!*s)return 0;
 while(*s){if(*s<'0'||*s>'9')return 0;s++;}
 return 1;
}
static char listing[65536];
static const char *titles(void){
 int n=0;listing[0]=0;
 for(int i=0;i<(int)(sizeof roots/sizeof *roots);i++){
  DIR *d=opendir(roots[i]);if(!d)continue;
  struct dirent *e;
  while(n<65480&&(e=readdir(d)))if(match(e->d_name,i))
   n+=snprintf(listing+n,sizeof listing-n,"%.9s\n",e->d_name);
  closedir(d);
 }
 return listing;
}
static void scan_dir(const char *base,const char *rel,int depth){
 if(depth>6||budget<=0||nf>=MAXPAKS){limited=1;return;}
 char path[768];if(snprintf(path,sizeof path,"%s%s",base,rel)>=(int)sizeof path)return;
 DIR *d=opendir(path);if(!d){if(errno==EPERM||errno==EACCES)blocked=1;return;}
 struct dirent *e;
 while((e=readdir(d))){
  if(--budget<=0||nf>=MAXPAKS){limited=1;break;}
  const char *name=e->d_name;if(!safe(name))continue;
  char r[480],p[768];struct stat st;
  if(snprintf(r,sizeof r,"%s/%s",rel,name)>=(int)sizeof r||snprintf(p,sizeof p,"%s%s",base,r)>=(int)sizeof p)continue;
  if(strstr(base,"/data/lokix/girdi/")&&strcmp(r,"/decima.json"))continue;
  if(lstat(p,&st))continue;
  if(S_ISDIR(st.st_mode)){
   if(depth<1||!strcasecmp(name,"projectpbz")||!strcasecmp(name,"valley")||!strcasecmp(name,"textlocalization")||!strcasecmp(name,"data")||!strcasecmp(name,"streamingassets")||!strcasecmp(name,"english")||!strcasecmp(name,"en")||!strcasecmp(name,"en-us")||!strcasecmp(name,"en-gb")||!strcasecmp(name,"localize")||!strcasecmp(name,"localizedstrings")||!strcasecmp(name,"languages")||!strcasecmp(name,"language")||!strcasecmp(name,"text")||!strcasecmp(name,"lang")||!strcasecmp(name,"native")||!strcasecmp(name,"natives")||!strcasecmp(name,"packed_ps5")||!strcasecmp(name,"locales")||!strcasecmp(name,"strings")||!strcasecmp(name,"content")||!strcasecmp(name,"paks")||!strcasecmp(name,"game")||!strcasecmp(name,"app0")||!strcasecmp(name,"localization")||!strcasecmp(name,"win64")||!strcasecmp(name,"ps5"))scan_dir(base,r,depth+1);
   continue;
  }
  if(!S_ISREG(st.st_mode))continue;
  const char *ext=strrchr(name,'.');if(!ext)continue;
  if((!strcasecmp(ext,".utoc")||!strcasecmp(ext,".ucas"))&&strcmp(title,"PPSA26136")&&strcmp(title,"PPSA34579"))iostore=1;
  if(st.st_size<4||st.st_size>1099511627776LL)continue;
  const char *types[]={".pak",".locres",".assets",".bundle",".unity3d",".arc",".rpf",".gxt2",".str",".ff",".core",".csv",".json"};
  int good=((!strcmp(title,"PPSA26136")||!strcmp(title,"PPSA34579"))&&!strcasecmp(ext,".ucas"))||(!strcasecmp(ext,".bin")&&(strcasestr(r,"/packed_ps5/")||strcasestr(name,"initial")||strcasestr(name,"remainder")));
  for(unsigned t=0;t<sizeof types/sizeof *types;t++)if(!strcasecmp(ext,types[t]))good=1;
  if(!good)continue;
  if((!strcasecmp(ext,".csv")||!strcasecmp(ext,".json"))&&
   !strcasestr(r,"english")&&!strcasestr(r,"/en")&&!strcasestr(r,"_en")&&!strcasestr(r,".en")&&!strcasestr(r,"local")&&!strcasestr(r,"language")&&!strcasestr(r,"/lang")&&!strcasestr(r,"strings")&&!strcasestr(r,"decima"))continue;
  int same=0;for(int j=0;j<nf;j++)if(!strcasecmp(files[j].rel,r))same=1;
  if(same)continue;
  struct archive *a=&files[nf++];strcpy(a->path,p);strcpy(a->rel,r);a->size=st.st_size;
 }
 closedir(d);
}
static const char *search(const char *id){
 if(phase||strlen(id)!=9||!title_ok(id))return "ORDER";
 strcpy(title,id);nf=iostore=blocked=limited=0;budget=18000;
 for(int i=0;i<(int)(sizeof roots/sizeof *roots)-1&&budget>0;i++){
  if(i>=2){
   char p[256];snprintf(p,sizeof p,"%s/%s",roots[i],id);scan_dir(p,"",0);continue;
  }
  for(int pass=0;pass<2;pass++){
   DIR *d=opendir(roots[i]);if(!d)break;
   struct dirent *e;
   while((e=readdir(d))){
    if(!match(e->d_name,i)||strncmp(id,e->d_name,9)||((strstr(e->d_name,"-patch")!=NULL)!=(pass==0)))continue;
    char p[384];snprintf(p,sizeof p,"%s/%s%s",roots[i],e->d_name,i?"":"/app0");scan_dir(p,"",0);
   }
   closedir(d);
  }
 }
 if(!strcmp(id,"PPSA16833")){
  for(int i=0;i<2;i++){
   char p[128];struct stat st;
   snprintf(p,sizeof p,"/mnt/usb%d/pakchunk0-ps5.pak",i);
   if(!stat(p,&st)&&st.st_size==9463380086LL&&nf<MAXPAKS){
    struct archive *a=&files[nf++];strcpy(a->path,p);strcpy(a->rel,"/dinner/content/paks/pakchunk0-ps5.pak");a->size=st.st_size;
   }
  }
 }
 int n=snprintf(listing,sizeof listing,"LIST %d %d %d\n",iostore,blocked,limited);
 for(int j=0;j<nf;j++){
  if(n>64900){listing[9]='1';break;}
  n+=snprintf(listing+n,sizeof listing-n,"%d %lld %s\n",j,files[j].size,files[j].rel);
 }
 record(title);return listing;
}
static int dirs_ok(void){
 if(!logdir("/data/homebrew")||!logdir(ROOT))return 0;
 char buf[600];strcpy(buf,OUT);
 for(char *s=buf+sizeof(ROOT);*s;s++)if(*s=='/'){
  *s=0;int ok=logdir(buf);*s='/';if(!ok)return 0;
 }
 return 1;
}
