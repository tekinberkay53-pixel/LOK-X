#include <stdint.h>
#define UNIT 1048576
#define NS 65
#define CAP 33554432
static int langfd=-1,ddjob;static struct stat langstat;
static int src=-1,dst=-1,phase,owned,count,mem;
static unsigned char *edits[NS],*a,*b;
static long long pos,loc[NS],TOTAL,FINAL;
static int sizes[NS],lengths[NS],growth[NS];
static time_t last;
static struct stat original;
#include "source.h"
static int present(const char *p){struct stat st;return lstat(p,&st)==0||errno!=ENOENT;}
static int getbytes(int,unsigned char *,size_t,long long);
#include "pair.h"
static void release_job(void){
 clear_pair();
 if(langfd>=0)close(langfd);
 langfd=-1;ddjob=0;
 if(src>=0)close(src);
 if(dst>=0)close(dst);
 if(owned)unlink(PART);
 for(int i=0;i<NS;i++){free(edits[i]);edits[i]=NULL;}
 free(a);free(b);a=b=NULL;
 dst=src=-1;phase=owned=mem=count=0;pos=0;
}
static const char *fail(const char *s){record(s);release_job();return s;}
static int getbytes(int f,unsigned char *p,size_t n,long long off){
 while(n){ssize_t got=pread(f,p,n,off);if(got<=0)return 0;p+=got;off+=got;n-=got;}
 return 1;
}
static const char *pick(int j,const char *id){
 if(phase||j<0||j>=nf||strcmp(id,title))return "ORDER";
 struct archive *v=&files[j];record(v->path);
 src=open(v->path,O_RDONLY|O_NOFOLLOW);
 if(src<0||fstat(src,&original)||!S_ISREG(original.st_mode)||original.st_size!=v->size)return fail("READ");
 TOTAL=FINAL=v->size;
 snprintf(OUT,sizeof OUT,ROOT "/%s%s",title,v->rel);
 snprintf(PART,sizeof PART,"%s.lokix.partial",OUT);
 if(!open_pair(v->path))return fail("TOC");last=time(NULL);phase=1;return "OK";
}
static int langread(unsigned char *p,size_t n,long long off){
 if(off<0||n>72904655||off>72904655-(long long)n)return 0;
 return langfd>=0&&getbytes(langfd,p,n,off);
}
static int langopen(void){
 if(langfd!=-1)return 1;
 if(strcmp(title,"PPSA09664"))return 0;
 int f=open(DATA "/lokix/dil_dosyalari/PPSA09664.lkm",O_RDONLY|O_NOFOLLOW);
 if(f<0)return 0;
 if(fstat(f,&langstat)||!S_ISREG(langstat.st_mode)||langstat.st_size!=72904655){close(f);return 0;}
 langfd=f;return 1;
}
static const char *begin_job(void){
 if(tocfd>=0){if(!paired||phase!=1||count!=1)return "ORDER";}
 else if(ddjob){if(phase!=1||langfd==-1||count!=1||sizes[0]>=TOTAL)return "ORDER";}
 else
 if(phase!=1||count<1||(count==1&&(loc[0]!=0||lengths[0]!=TOTAL||sizes[0]!=FINAL))||loc[count-1]+lengths[count-1]!=TOTAL)return "ORDER";
 if(!dirs_ok())return fail("PATH");
 if(present(PART))return fail("PARTIAL");
 if(!strcmp(title,"PPSA16833")&&(present(ROOT "/PPSA16833/dinner/content/paks/pakchunk0-ps5_99_P.pak")||present(ROOT "/PPSA16833/dinner/content/paks/pakchunk0-ps5_731_P.pak")))return fail("OLD");
 long long avail=space_left(src);
 if(avail<0)return fail("SPACE_UNKNOWN");
 if(avail<FINAL+67108864)return fail("SPACE");
 if(present(OUT))return fail("EXISTS");
 a=malloc(UNIT);b=malloc(UNIT);
 if(!a||!b)return fail("MEMORY");
 dst=open(PART,O_CREAT|O_EXCL|O_RDWR|O_NOFOLLOW,0644);
 if(dst<0)return fail("CREATE");
 owned=1;phase=2;pos=0;last=time(NULL);record("Output started");return "OK";
}
static int fill(unsigned char *buffer,long long where,int n){
 if(ddjob){
  long long base=(TOTAL+15)/16*16;
  while(n>0){
   int take=n;
   if(where<sizes[0]){
    if(sizes[0]-where<take)take=(int)(sizes[0]-where);
    memcpy(buffer,edits[0]+where,take);
   }else if(where<TOTAL){
    if(TOTAL-where<take)take=(int)(TOTAL-where);
    if(!getbytes(src,buffer,take,where))return 0;
   }else if(where<base){
    if(base-where<take)take=(int)(base-where);
    memset(buffer,0,take);
   }else if(!langread(buffer,take,where-base+49120))return 0;
   n-=take;where+=take;buffer+=take;
  }
  return 1;
 }
 int i=0,shift=0;
 while(n>0){
  while(i<count&&where>=loc[i]+shift+lengths[i]+growth[i]){shift+=growth[i];i++;}
  if(i==count)return paired&&getbytes(src,buffer,n,where-shift);
  long long start=loc[i]+shift;int take=n;
  if(where<start){
   if(start-where<n)take=(int)(start-where);
   if(!getbytes(src,buffer,take,where-shift))return 0;
  }else{
   long long at=where-start,end=start+lengths[i]+growth[i];
   if(end-where<n)take=(int)(end-where);
   if(at<sizes[i]){if(sizes[i]-at<take)take=(int)(sizes[i]-at);memcpy(buffer,edits[i]+at,take);}
   else memset(buffer,0,take);
  }
  if(take<=0)return 0;
  buffer+=take;where+=take;n-=take;
 }
 return 1;
}


static const char *step_job(void){
 static char reply[64];
 if(phase<2)return "ORDER";
 last=time(NULL);
 for(int j=0;j<32&&pos<FINAL;j++){
  int n=FINAL-pos<UNIT?(int)(FINAL-pos):UNIT;
  if(!fill(a,pos,n))return fail("READ");
  if(phase==2){
   int w=0;
   while(w<n){ssize_t r=write(dst,a+w,n-w);if(r<=0)return fail("WRITE");w+=r;}
  }else if(!getbytes(dst,b,n,pos)||memcmp(a,b,n))return fail("VERIFY");
  pos+=n;
 }
 if(pos==FINAL){
  struct stat st;
  if(fstat(src,&st)||st.st_size!=TOTAL||st.st_mtime!=original.st_mtime)return fail("CHANGED");
  if(ddjob&&langfd>=0&&(fstat(langfd,&st)||st.st_size!=langstat.st_size||st.st_mtime!=langstat.st_mtime))return fail("CHANGED");
  if(paired&&(fstat(tocfd,&st)||st.st_size!=tocstat.st_size||st.st_mtime!=tocstat.st_mtime||present(tocOut)))return fail("CHANGED");
  if(fstat(dst,&st)||st.st_size!=FINAL)return fail("VERIFY");
  if(phase==2){if(fsync(dst))return fail("WRITE");phase=3;pos=0;}
  else{
   int rc=close(dst);dst=-1;
   if(rc||present(OUT)||rename(PART,OUT))return fail("RENAME");
   owned=0;
   if(paired&&(present(tocOut)||rename(tocPart,tocOut))){unlink(OUT);return fail("RENAME");}
   tocOwned=0;save_receipt();release_job();record("Output verified");return "DONE";
  }
 }
 snprintf(reply,sizeof reply,"%s %lld",phase==2?"BUILD":"VERIFYING",(long long)((double)pos*1000000.0/FINAL));
 return reply;
}
