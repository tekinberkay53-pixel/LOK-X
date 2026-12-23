#ifndef DATA
#define DATA "/data"
#endif
#define LOGDIR DATA "/lokix/logs"
static int logdir(const char *name){
 struct stat st;
 if(mkdir(name,0755)&&errno!=EEXIST)return 0;
 return !lstat(name,&st)&&S_ISDIR(st.st_mode);
}
static int logs_ready;
static void init_logs(void){
 static const char *versions[]={"021","022","023","024","030","040","050"};
 if(!logdir(DATA "/lokix")||!logdir(LOGDIR))return;
 logs_ready=1;
 for(unsigned i=0;i<sizeof versions/sizeof *versions;i++){
  char src[192],dst[224];struct stat st;
  snprintf(src,sizeof src,DATA "/LOKIX-%s.log",versions[i]);
  if(lstat(src,&st)||!S_ISREG(st.st_mode))continue;
  for(int k=0;k<100;k++){
   if(!k)snprintf(dst,sizeof dst,LOGDIR "/LOKIX-%s.log",versions[i]);
   else snprintf(dst,sizeof dst,LOGDIR "/LOKIX-%s-%d.log",versions[i],k);
   if(!lstat(dst,&st))continue;
   if(errno==ENOENT)rename(src,dst);
   break;
  }
 }
}
static void record(const char *message){
 if(!logs_ready)return;
 int fd=open(LOGDIR "/lokix.log",O_WRONLY|O_CREAT|O_APPEND|O_NOFOLLOW,0600);
 if(fd<0)return;
 char entry[512];snprintf(entry,sizeof entry,"%lld [CSV 0.9.6] %.400s\n",(long long)time(NULL),message);
 write(fd,entry,strlen(entry));close(fd);
}

