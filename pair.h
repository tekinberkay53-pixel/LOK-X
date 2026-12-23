#include "b3/blake3.h"
static int paired,tocfd=-1,tocOwned;
static char tocOut[640],tocPart[660];
static struct stat tocstat;
static void clear_pair(void){
 if(tocfd>=0)close(tocfd);
 if(tocOwned)unlink(tocPart);
 paired=tocOwned=0;tocfd=-1;
}
static int open_pair(const char *p){
 const char *ext=strrchr(p,'.');
 if(!ext||strcasecmp(ext,".ucas"))return 1;
 if(strcmp(title,"PPSA26136")&&strcmp(title,"PPSA34579"))return 0;
 char file[800];strcpy(file,p);strcpy(strrchr(file,'.'),".utoc");
 tocfd=open(file,O_RDONLY|O_NOFOLLOW);
 if(tocfd<0){strcpy(strrchr(file,'.'),".UTOC");tocfd=open(file,O_RDONLY|O_NOFOLLOW);}
 if(tocfd<0||fstat(tocfd,&tocstat)||!S_ISREG(tocstat.st_mode)||tocstat.st_size<144||tocstat.st_size>CAP)return 0;
 strcpy(tocOut,OUT);strcpy(strrchr(tocOut,'.'),strrchr(file,'.'));
 snprintf(tocPart,sizeof tocPart,"%s.lokix.partial",tocOut);
 return 1;
}
static int store_pair(unsigned char *data,int n){
 if(n<144||memcmp(data,"-==--==--==--==-",16)||!dirs_ok()||present(tocOut)||present(tocPart)||present(OUT))return 0;
 int f=open(tocPart,O_CREAT|O_EXCL|O_RDWR|O_NOFOLLOW,0644);if(f<0)return 0;
 tocOwned=1;
 int written=0;
 while(written<n){ssize_t k=write(f,data+written,n-written);if(k<=0)break;written+=k;}
 int ok=written==n&&!fsync(f);unsigned char buf[8192];
 for(int j=0;ok&&j<n;j+=8192){
  int len=n-j<8192?n-j:8192;
  ok=getbytes(f,buf,len,j)&&!memcmp(buf,data+j,len);
 }
 if(close(f))ok=0;
 if(!ok)return 0;
 paired=1;return 1;
}
static const char *chunk_sum(unsigned char *data,int n){
 static char out[41];unsigned char hash[20];blake3_hasher ctx;
 blake3_hasher_init(&ctx);blake3_hasher_update(&ctx,data,n);blake3_hasher_finalize(&ctx,hash,20);
 for(int i=0;i<20;i++)snprintf(out+i*2,3,"%02x",hash[i]);
 return out;
}
static void save_receipt(void){
 if(!logdir(DATA "/lokix/cikti"))return;
 char path[150];snprintf(path,sizeof path,DATA "/lokix/cikti/%s.last",title);
 int f=open(path,O_WRONLY|O_CREAT|O_TRUNC|O_NOFOLLOW,0644);
 if(f<0)return;
 char buf[1400];int n=snprintf(buf,sizeof buf,"%s\n%lld\n%s\n",OUT,FINAL,paired?tocOut:"");
 if(n>0&&n<(int)sizeof buf)write(f,buf,n);
 close(f);
}
static int has_receipt(const char *id){
 char path[160],prefix[100],buf[1400]={0};struct stat st;
 snprintf(path,sizeof path,DATA "/lokix/cikti/%.9s.last",id);
 snprintf(prefix,sizeof prefix,ROOT "/%.9s/",id);
 int f=open(path,O_RDONLY|O_NOFOLLOW);
 if(f<0)return 0;
 int n=read(f,buf,sizeof buf-1);close(f);
 if(n<=0||strncmp(prefix,buf,strlen(prefix))||strstr(buf,".."))return 0;
 char *end=strchr(buf,'\n');if(!end)return 0;*end++=0;
 if(lstat(buf,&st)||!S_ISREG(st.st_mode)||st.st_size!=atoll(end))return 0;
 char *other=strchr(end,'\n');if(!other)return 0;other++;
 end=strchr(other,'\n');if(!end)return 0;*end=0;
 return !*other||(!strncmp(prefix,other,strlen(prefix))&&!lstat(other,&st)&&S_ISREG(st.st_mode));
}
