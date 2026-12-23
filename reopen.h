// Only recognize the local LOKIX HTML shell, never open an unrelated listener.
static int lokix_page(const char *response){
 const char *body=strstr(response,"\r\n\r\n");
 return body && !strncmp(response,"HTTP/1.1 200 OK\r\n",17)
   && !strncmp(body+4,"<!doctype html><html lang=\"en\">",31)
   && strstr(body+4,"<title>LOKIX</title>")!=NULL;
}
#ifndef UNIT_TEST
static int running(void){
 int fd=socket(AF_INET,SOCK_STREAM,0);
 if(fd<0)return 0;
 struct timeval tv={2,0};
 setsockopt(fd,SOL_SOCKET,SO_RCVTIMEO,&tv,sizeof tv);
 setsockopt(fd,SOL_SOCKET,SO_SNDTIMEO,&tv,sizeof tv);
 struct sockaddr_in a={.sin_len=sizeof a,.sin_family=AF_INET,.sin_port=htons(8765)};
 a.sin_addr.s_addr=htonl(INADDR_LOOPBACK);
 int ok=0;
 if(!connect(fd,(void*)&a,sizeof a)){
  sendall(fd,"GET / HTTP/1.1\r\nHost: 127.0.0.1:8765\r\nConnection: close\r\n\r\n");
  char buf[2048]={0};size_t used=0;
  for(int i=0;i<32&&used<sizeof buf-1;i++){
   ssize_t n=recv(fd,buf+used,sizeof buf-1-used,0);
   if(n<=0)break;
   used+=n;
   if(lokix_page(buf)){ok=1;break;}
  }
 }
 close(fd);
 return ok;
}
static void open_ui(void){
 int init=sceUserServiceInitialize(NULL);
 int browser=sceSystemServiceLaunchWebBrowser("http://127.0.0.1:8765/",NULL);
 char result[120];
 snprintf(result,sizeof result,"03 - Browser 0x%08X / User 0x%08X",browser,init);
 note(result);
 if(!init)sceUserServiceTerminate();
}
#endif
