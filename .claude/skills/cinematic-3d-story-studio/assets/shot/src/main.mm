#import <Metal/Metal.h>
#include "geo.h"
#include "film.h"
using Tex=id<MTLTexture>;using Pipe=id<MTLRenderPipelineState>;
int main(int argc,char**argv){@autoreleasepool{
 if(argc!=4)return 2;
 int w=atoi(argv[1]),h=w*9/16,first=atoi(argv[2]),count=atoi(argv[3]);
 id<MTLDevice>d=MTLCreateSystemDefaultDevice();NSError*err=nil;
 if(!d){fprintf(stderr,"Metal device unavailable\n");return 3;}
 auto lib=[d newLibraryWithSource:[NSString stringWithContentsOfFile:@"src/lake.metal" encoding:NSUTF8StringEncoding error:&err] options:nil error:&err];
 if(!lib){NSLog(@"%@",err);return 1;}
 auto queue=[d newCommandQueue];auto rgba=MTLPixelFormatRGBA16Float,dep=MTLPixelFormatDepth32Float,out=MTLPixelFormatRGBA8Unorm;
 auto tex=[&](MTLPixelFormat fmt,int a,int b,bool mip=false,bool rd=false)->Tex{
 auto u=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:fmt width:a height:b mipmapped:mip];
 u.usage=MTLTextureUsageRenderTarget|MTLTextureUsageShaderRead;u.storageMode=rd?(d.hasUnifiedMemory?MTLStorageModeShared:MTLStorageModeManaged):MTLStorageModePrivate;return [d newTextureWithDescriptor:u];};
 auto pipe=[&](NSString*v,NSString*f,bool depth=true)->Pipe{
 auto u=[MTLRenderPipelineDescriptor new];u.vertexFunction=[lib newFunctionWithName:v];u.fragmentFunction=[lib newFunctionWithName:f];
 u.colorAttachments[0].pixelFormat=depth?rgba:out;if(depth)u.depthAttachmentPixelFormat=dep;
 NSError*e=nil;auto p=[d newRenderPipelineStateWithDescriptor:u error:&e];if(!p){NSLog(@"%@",e);exit(1);}return p;};
 auto sky=pipe(@"screen",@"sky"),water=pipe(@"screen",@"water"),solid=pipe(@"shape",@"solid"),finish=pipe(@"screen",@"finish",false);
 auto sunpass=[MTLRenderPipelineDescriptor new];sunpass.vertexFunction=[lib newFunctionWithName:@"shadowVertex"];sunpass.depthAttachmentPixelFormat=dep;
 auto caster=[d newRenderPipelineStateWithDescriptor:sunpass error:&err];if(!caster){NSLog(@"%@",err);return 1;}
 auto sm=tex(dep,2048,2048);
 auto z=[MTLDepthStencilDescriptor new];z.depthCompareFunction=MTLCompareFunctionLess;z.depthWriteEnabled=YES;auto depth=[d newDepthStencilStateWithDescriptor:z];
 auto refl=tex(rgba,w/2,h/2),pic=tex(rgba,w,h,true),z1=tex(dep,w/2,h/2),z2=tex(dep,w,h),final=tex(out,w,h,false,true),noise=tex(MTLPixelFormatR8Unorm,512,512,false,true);
 vector<unsigned char> bytes(w*h*4),randoms(512*512);for(auto&v:randoms)v=gen()&255;
 [noise replaceRegion:MTLRegionMake2D(0,0,512,512) mipmapLevel:0 withBytes:randoms.data() bytesPerRow:512];
 double start=NSDate.timeIntervalSinceReferenceDate;g.reserve(480000);
 id<MTLBuffer>vb=nil;
 for(int i=0;i<count;i++){@autoreleasepool{
 int no=first+i;
 g.clear();frame f=film(no/24.f);size_t sz=g.size()*sizeof(vert);
 if(vb.length<sz)vb=[d newBufferWithLength:sz+1024*1024 options:MTLResourceStorageModeShared];
 memcpy(vb.contents,g.data(),sz);
 auto cmd=[queue commandBuffer];
 {
 auto sp=[MTLRenderPassDescriptor renderPassDescriptor];
 sp.depthAttachment.texture=sm;sp.depthAttachment.clearDepth=1;sp.depthAttachment.loadAction=MTLLoadActionClear;sp.depthAttachment.storeAction=MTLStoreActionStore;
 auto rd=[cmd renderCommandEncoderWithDescriptor:sp];
 [rd setRenderPipelineState:caster];[rd setDepthStencilState:depth];[rd setDepthBias:1.15 slopeScale:1.45 clamp:.0013];
 [rd setVertexBytes:&f length:sizeof(f) atIndex:1];[rd setVertexBuffer:vb offset:0 atIndex:0];
 [rd drawPrimitives:MTLPrimitiveTypeTriangle vertexStart:0 vertexCount:g.size()];[rd endEncoding];
 }
 for(int j=0;j<=2;j++){
 f.env.y=j==0?-1:1;
 auto pass=[MTLRenderPassDescriptor renderPassDescriptor];auto c=pass.colorAttachments[0];c.texture=j==0?refl:(j==1?pic:final);c.loadAction=MTLLoadActionDontCare;c.storeAction=MTLStoreActionStore;
 if(j<2){pass.depthAttachment.texture=j==0?z1:z2;pass.depthAttachment.clearDepth=1;pass.depthAttachment.loadAction=MTLLoadActionClear;pass.depthAttachment.storeAction=MTLStoreActionStore;}
 auto rd=[cmd renderCommandEncoderWithDescriptor:pass];
 [rd setFragmentTexture:noise atIndex:0];[rd setFragmentBytes:&f length:sizeof(f) atIndex:0];
 auto screen=[&](Pipe p){[rd setRenderPipelineState:p];[rd drawPrimitives:MTLPrimitiveTypeTriangle vertexStart:0 vertexCount:3];};
 if(j<2){
 [rd setFragmentTexture:sm atIndex:3];screen(sky);if(j==1){[rd setFragmentTexture:refl atIndex:1];screen(water);}
 [rd setDepthStencilState:depth];[rd setRenderPipelineState:solid];[rd setVertexBytes:&f length:sizeof(f) atIndex:1];[rd setVertexBuffer:vb offset:0 atIndex:0];
 [rd drawPrimitives:MTLPrimitiveTypeTriangle vertexStart:0 vertexCount:g.size()];
 }else{[rd setFragmentTexture:pic atIndex:1];[rd setFragmentTexture:z2 atIndex:2];screen(finish);}
 [rd endEncoding];if(j==1){auto bl=[cmd blitCommandEncoder];[bl generateMipmapsForTexture:pic];[bl endEncoding];}}
 if(!d.hasUnifiedMemory){auto bl=[cmd blitCommandEncoder];[bl synchronizeResource:final];[bl endEncoding];}[cmd commit];[cmd waitUntilCompleted];if(cmd.error){NSLog(@"%@",cmd.error);return 1;}
 [final getBytes:bytes.data() bytesPerRow:4*w fromRegion:MTLRegionMake2D(0,0,w,h) mipmapLevel:0];
 fwrite(bytes.data(),1,bytes.size(),stdout);
 if(i%120==0||i==count-1)fprintf(stderr,"%d %lu vertices %.3fs\n",no,g.size(),NSDate.timeIntervalSinceReferenceDate-start);
 }}
}}
