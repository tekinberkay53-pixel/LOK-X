#include <sys/types.h>
#include <sys/socket.h>
#include <sys/param.h>
#include <sys/mount.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <unistd.h>
#include <poll.h>
#include <sys/stat.h>
#include <errno.h>
#include <fcntl.h>
#include "page.h"
#include "logs.h"
int sceSystemServiceLaunchWebBrowser(const char *,void *);
int sceUserServiceInitialize(void *);
int sceUserServiceTerminate(void);
int sceKernelSendNotificationRequest(int,void*,size_t,int);
static int stop;
static void note(const char *s){
 struct {char pad[45],msg[3075];} n={0};
 snprintf(n.msg,sizeof n.msg,"LOKIX %s",s);
 sceKernelSendNotificationRequest(0,&n,sizeof n,0);record(n.msg);
}
static int sendbytes(int fd,const void *data,size_t n){
 const char *p=data;
 while(n){ssize_t k=send(fd,p,n,MSG_NOSIGNAL);if(k<=0)return 0;n-=k;p+=k;}return 1;
}
static void sendall(int fd,const char *p){sendbytes(fd,p,strlen(p));}
#include "reopen.h"
static long long space_left(int unused){
 int fd=open("/data/homebrew/backports",O_RDONLY|O_DIRECTORY);struct statfs st;
 if(fd<0)return -1;
 int r=fstatfs(fd,&st);close(fd);if(r||st.f_bavail<0)return -1;
 return st.f_bavail*st.f_bsize;
}
#include "pak.h"
static void header(int f,size_t n,const char *type){
 char h[340];snprintf(h,sizeof h,"HTTP/1.1 200 OK\r\nConnection: close\r\nCache-Control: no-store\r\nX-Frame-Options: DENY\r\nContent-Type: %s\r\nContent-Length: %zu\r\n\r\n",type,n);sendall(f,h);
}
#include "dict.h"
static void serve(int f){
 struct timeval tv={12,0};setsockopt(f,SOL_SOCKET,SO_RCVTIMEO,&tv,sizeof tv);setsockopt(f,SOL_SOCKET,SO_SNDTIMEO,&tv,sizeof tv);
 char req[8193]={0},path[64],method[10],*end=NULL;int used=0;
 while(!(end=strstr(req,"\r\n\r\n"))&&used<8192){
  int k=recv(f,req+used,8192-used,0);if(k<=0)return;used+=k;
 }
 if(!end)return;
 end+=4;int buffered=used-(end-req);end[-1]=0;
 if(sscanf(req,"%9s %63s",method,path)!=2||!strcasestr(req,"\r\nHost: 127.0.0.1:8765\r\n"))return;
 if(!strcmp(path,"/")&&!strcmp(method,"GET")){header(f,strlen(page),"text/html; charset=utf-8");sendall(f,page);return;}
 if(strcmp(method,"POST")||!strcasestr(req,"\r\nX-Lokix: 1\r\n"))return;
 if(!strcmp(path,"/catalog")){catalog(f);return;}
 if(!strcmp(path,"/aeskeys")){aeskeys(f);return;}
 if(!strncmp(path,"/csv/",5)){dictionary(f,path+5);return;}
 const char *answer="ORDER";int j=0,n=0,g=0;long long off=0;char code[12];
 if(!strcmp(path,"/titles")&&!phase)answer=titles();
 else if(!strncmp(path,"/scan/",6))answer=search(path+6);
 else if(sscanf(path,"/pick/%9[A-Z0-9]/%3d",code,&j)==2)answer=pick(j,code);
 else if(!phase&&!strcmp(title,"PPSA34579")&&!strcmp(path,"/pbdiag")){
  char *cl=strcasestr(req,"\r\nContent-Length:");
  int len=cl?atoi(cl+17):0;
  if(len>0&&len<=61000&&buffered<=len){
   char *msg=malloc(len+1);
   if(msg){
    memcpy(msg,end,buffered);
    while(buffered<len){int k=recv(f,msg+buffered,len-buffered,0);if(k<=0)break;buffered+=k;}
    if(buffered==len){
     msg[len]=0;record("PPSA34579 analysis");
     char *save=NULL;
     for(char *row=strtok_r(msg,"\n",&save);row;row=strtok_r(NULL,"\n",&save))record(row);
     answer="OK";
    }
    free(msg);
   }
  }
 }
 else if(!strcmp(path,"/begin"))answer=begin_job();
 else if(!strcmp(path,"/step"))answer=step_job();
 else if(!strcmp(path,"/cancel")){release_job();answer="CANCEL";}
 else if(!strcmp(path,"/stop")&&!phase){stop=1;answer="STOP";}
 else if(phase==1&&tocfd>=0&&!strcmp(path,"/toc")){
  last=time(NULL);int len=tocstat.st_size;unsigned char *data=malloc(len);
  if(data&&getbytes(tocfd,data,len,0)){header(f,len,"application/octet-stream");sendbytes(f,data,len);free(data);return;}
  free(data);answer=fail("READ");
 }
 else if(phase==1&&sscanf(path,"/part/%8lld/%8d",&off,&n)==2&&off>=0&&n>0&&n<=4194304&&off<=72904655-n&&langopen()){
  last=time(NULL);unsigned char *p=malloc(n);
  if(p&&langread(p,n,off)){header(f,n,"application/octet-stream");sendbytes(f,p,n);free(p);return;}
  free(p);answer=fail("READ");
 }
 else if(phase==1&&sscanf(path,"/read/%14lld/%8d",&off,&n)==2&&off>=0&&n>0&&n<=CAP&&off<=TOTAL-n){
  last=time(NULL);unsigned char *p=malloc(n);
  if(p&&getbytes(src,p,n,off)){header(f,n,"application/octet-stream");sendbytes(f,p,n);free(p);return;}
  free(p);answer=fail("READ");
 }else if(phase==1){
  last=time(NULL);int sum=tocfd>=0&&!strcmp(path,"/sum"),pair=tocfd>=0&&count==1&&!paired&&!strcmp(path,"/pair");int directory=!strcmp(path,"/directory")&&langfd!=-1&&!count;int json=!strcmp(path,"/translated"),whole=!strcmp(path,"/whole")&&!count&&TOTAL<=CAP;int export_csv=!strcmp(path,"/export")||json;
  char *cl=strcasestr(req,"\r\nContent-Length:");
  int len=cl?atoi(cl+17):0;
  if(!export_csv&&strstr(OUT,"/decima.json"))answer="ORDER";
  else if(len<=0||len>CAP||buffered>len)answer="SIZE";
  else if(pair||sum||directory||whole||(export_csv&&len<=16000000)||(count<NS&&mem+len<=64000000&&sscanf(path,"/edit/%14lld/%8d/%8d",&off,&n,&g)==3&&off>=0&&n>0&&n<=CAP&&off<=TOTAL-n&&g>=0&&g<=CAP&&len<=n+g&&(!count||off>=loc[count-1]+lengths[count-1]))){
   unsigned char *p=malloc(len);
   if(!p)answer="MEMORY";
   else{
    memcpy(p,end,buffered);
    while(buffered<len){int k=recv(f,p+buffered,len-buffered,0);if(k<=0)break;buffered+=k;}
    if(buffered!=len){free(p);answer="TRANSFER";}
    else if(sum){answer=chunk_sum(p,len);free(p);}
    else if(pair){answer=store_pair(p,len)?"OK":"PAIR";free(p);}
    else if(directory){
     unsigned char orig[16];
     if(len<49120||len>=TOTAL||!getbytes(src,orig,16,0)||memcmp(p,orig,16)||memcmp(p,"KPKA",4)||16LL+48LL*((uint32_t*)p)[2]!=len){free(p);answer="SIZE";}
     else{edits[0]=p;sizes[0]=len;FINAL=(TOTAL+15)/16*16+72904655-49120;count=ddjob=1;answer="OK";}
    }
    else if(export_csv){
     char name[150];snprintf(name,sizeof name,DATA "/lokix/cikti/%s.%s",title,json?"json":"csv");
     int fd=logdir(DATA "/lokix/cikti")?open(name,O_CREAT|O_EXCL|O_WRONLY|O_NOFOLLOW,0644):-1;
     if(fd<0)answer=errno==EEXIST?"CSV_EXISTS":"WRITE";
     else{
      int w=0;while(w<len){ssize_t k=write(fd,p+w,len-w);if(k<=0)break;w+=k;}
      if(close(fd)||w!=len){unlink(name);answer="WRITE";}else answer="OK";
     }
     free(p);
    }else{
     if(whole){off=0;n=(int)TOTAL;g=len-n;}
     edits[count]=p;loc[count]=off;lengths[count]=n;growth[count]=g;sizes[count++]=len;
     mem+=len;FINAL+=g;answer="OK";
    }
   }
  }
 }


 header(f,strlen(answer),"text/plain");sendall(f,answer);
}
int main(void){
 init_logs();folder_ok();logdir(DATA "/lokix/girdi");
 int s=socket(AF_INET,SOCK_STREAM,0),one=1;
 struct sockaddr_in addr={.sin_len=sizeof addr,.sin_family=AF_INET,.sin_port=htons(8765)};
 addr.sin_addr.s_addr=htonl(INADDR_LOOPBACK);
 if(s<0)return 1;
 setsockopt(s,SOL_SOCKET,SO_REUSEADDR,&one,sizeof one);
 if(bind(s,(void*)&addr,sizeof addr)||listen(s,6)){
  close(s);if(running()){note("Stop older service first");open_ui();}else note("Port 8765 unavailable");return 1;
 }
 note("0.9.6-AES - LOKIX");open_ui();
 struct pollfd p={s,POLLIN,0};
 while(!stop){
  if(phase&&time(NULL)-last>300)fail("TIMEOUT");
  int r=poll(&p,1,1000);if(r<0&&errno!=EINTR)break;if(r<=0)continue;
  int f=accept(s,NULL,NULL);if(f>=0){serve(f);close(f);}
 }
 release_job();close(s);return 0;
}
