// On the stairs the rail falls with the nosings. Its high end returns
// to the level cap, leaving the full stair entrance open between the returns.
export function stairGuard({box,metal,railPane,second:y},well){
  const {left,right,head,foot}=well
  const cap=0x938978, edge=0x619183
  const length=head-foot
  function panel(x,z,w,angle){
    box(x,y+.545,z,w-.009,.991,.018,0x97b4ae,railPane,angle)
    box(x,y+.059,z,w,.095,.12,0x45392f,metal,angle)
    box(x,y+1.048,z,w,.046,.063,cap,metal,angle)
    box(x+.5*w*Math.cos(angle),y+.553,z-.5*w*Math.sin(angle),.007,.97,.024,edge,metal,angle)
  }
  for(const side of [left,right]){
    const s=side===left?1:-1
    for(let j=0;j<6;j++)panel(side,foot+length*(j+.5)/6,length/6,Math.PI/2)
    box(side,y+.545,head,.023,1.003,.023,edge,metal)
    box(side+s*.066,y+1.048,head,.194,.046,.064,cap,metal)
    box(side+s*.135,y+.986,head,.051,.112,.064,cap,metal)
  }
  for(const k of [-1,1])panel((left+right)/2+k*(right-left)/4,foot,(right-left)/2,0)
}
