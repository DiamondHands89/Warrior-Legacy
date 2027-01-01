/** Where everything lies on a painted face. */

/** Everything below is measured in 256ths of the width of a face. */
export const FW = 0.19, U = 256, V = 296, PX = (x: number) => 128 + (x / FW) * 256, PY = (y: number) => 256 * (1 - (y + 0.012) / 0.2), EX = 20, EY = 58, EW = 216, EH = 88, MX = 86, MW = 84, MH = 74, ALL = V + EH * 3 + MH * 2;
/** The same numbers for the shader: `uFr` holds which eyes, which mouth, and how far down the mouth is. */
export const FACE_GL = `vec4 face(vec3 p){vec2 q=vec2(p.x*${(256 / FW).toFixed(3)}+128.,256.-(p.y+.012)*1280.),g=q;const vec2 S=vec2(${U}.,${ALL}.);
if(uFr.x>.5&&q.x>${EX}.&&q.x<${EX + EW}.&&q.y>${EY}.&&q.y<${EY + EH}.)g=q-vec2(${EX}.,${EY}.)+vec2(0.,${V}.+(uFr.x-1.)*${EH}.);
else if(uFr.y>.5&&q.x>${MX}.&&q.x<${MX + MW}.&&q.y>uFr.z&&q.y<uFr.z+${MH}.)g=q-vec2(${MX}.,uFr.z)+vec2(mod(uFr.y-1.,3.)*${MW}.,${V + EH * 3}.+floor((uFr.y-1.)/3.)*${MH}.);
return textureGrad(uMap,g/S,dFdx(q)/S,dFdy(q)/S);}`;
export const EYE = { calm: 0, shut: 1, fight: 2, hurt: 3 }, LIP = { calm: 0, fight: 1, hurt: 2, a: 3, o: 4, e: 5, m: 6 };
