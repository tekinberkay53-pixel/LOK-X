#include <dirent.h>
#define FOLDER DATA "/lokix/dil_dosyalari"
static int valid_name(const char *s){
 size_t n=strlen(s);
 if(n<13||n>30||strncmp(s,"PPSA",4)||strcmp(s+n-4,".csv"))return 0;
 for(int k=4;k<9;k++)if(s[k]<'0'||s[k]>'9')return 0;
 if(n==13)return 1;
 if(n<16||s[9]!='.')return 0;
 for(size_t k=10;k<n-4;k++){
  char c=s[k];
  if(c>='a'&&c<='z')continue;
  if(k>11&&k<n-5&&c=='-'&&s[k-1]!='-')continue;
  if(k>11&&c>='0'&&c<='9')continue;
  return 0;
 }
 return 1;
}
static int folder_ok(void){return logdir(DATA "/lokix")&&logdir(FOLDER);}
static void catalog(int f){
 char *buf=malloc(65536);if(!buf)return;
 DIR *d=folder_ok()?opendir(FOLDER):NULL;
 int n=snprintf(buf,65536,"%s\n",d?"OK":"FOLDER");
 if(d){
  struct dirent *e;
  while((e=readdir(d))){
   int lkm=!strcmp(e->d_name,"PPSA09664.lkm");if(!lkm&&!valid_name(e->d_name))continue;
   char p[384];struct stat st;
   snprintf(p,sizeof p,"%s/%s",FOLDER,e->d_name);
   if(lstat(p,&st)||!S_ISREG(st.st_mode)||(lkm&&st.st_size!=72904655))continue;
   if(n>65400){memcpy(buf,"XX",2);break;}
   n+=snprintf(buf+n,65536-n,"D %s %lld\n",e->d_name,(long long)st.st_size);
  }
  closedir(d);
 }
 int top=n;
 for(int i=0;i<top&&n<65490;i++)if((i==0||buf[i-1]=='\n')&&(buf[i]=='B'||buf[i]=='D')&&buf[i+1]==' '&&title_ok(buf+i+2)&&has_receipt(buf+i+2)){
   char id[10];memcpy(id,buf+i+2,9);id[9]=0;n+=snprintf(buf+n,65536-n,"O %s\n",id);
 }
 header(f,n,"text/plain");sendbytes(f,buf,n);free(buf);
}
static void aeskeys(int f){
 struct stat st;int fd=folder_ok()?open(FOLDER "/aes_keys.txt",O_RDONLY|O_NOFOLLOW|O_NONBLOCK):-1;
 if(fd>=0){
  if(!fstat(fd,&st)&&S_ISREG(st.st_mode)&&st.st_size>0&&st.st_size<=65536){
   size_t n=st.st_size;unsigned char *buf=malloc(n);
   if(buf&&getbytes(fd,buf,n,0)){close(fd);header(f,n,"text/plain");sendbytes(f,buf,n);free(buf);return;}
   free(buf);
  }
  close(fd);
 }
 header(f,0,"text/plain");
}
static void dictionary(int f,const char *key){
 if(phase!=1||strlen(key)<14||!valid_name(key+1)||strncmp(key+1,title,9))goto error;
 if(*key=='D'&&folder_ok()){
  char p[128];struct stat st;
  snprintf(p,sizeof p,"%s/%s",FOLDER,key+1);
  int fd=open(p,O_RDONLY|O_NOFOLLOW|O_NONBLOCK);
  if(fd>=0){
   if(!fstat(fd,&st)&&S_ISREG(st.st_mode)&&st.st_size>0&&st.st_size<=16000000){
    size_t n=st.st_size;unsigned char *buf=malloc(n);
    if(buf&&getbytes(fd,buf,n,0)){
     close(fd);header(f,n,"application/octet-stream");sendbytes(f,buf,n);free(buf);return;
    }
    free(buf);
   }
   close(fd);
  }
 }
error:header(f,0,"text/plain");
}
