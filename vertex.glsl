uniform float uSize;
uniform vec2 uResolution;
attribute float aSize;
attribute float aTimeMultiplier;

uniform float uProgress;
float remap(float value, float originMin, float originMax, float destinationMin, float destinationMax){
    return destinationMin + (value - originMin) * (destinationMax - destinationMin) / (originMax - originMin);
}


void main(){
    vec3 newPosition = position;
  
    float progress = uProgress * aTimeMultiplier;
  
    // 0から0.1の範囲を0から1の新しい範囲に変換
    float explodingProgress = remap(progress, 0.0, 0.1, 0.0, 1.0);
    //progressが0.1より大きくなるっても、explodingProgressが1を超えないように制限
    explodingProgress = clamp(explodingProgress, 0.0, 1.0);
    //最初は速く、終わりにかけて遅く
    explodingProgress = 1.0 - pow(1.0 - explodingProgress, 3.0);
  //explodingProgressが0の場合、結果はvec3(0.0)、explodingProgressが1の場合、結果はnewPosition
    newPosition = mix(vec3(0.0), newPosition, explodingProgress);
   // newPosition *= explodingProgress;
  
    // 0.1から1,を0から1
    float fallingProgress = remap(progress, 0.1, 1.0, 0.0, 1.0);
    fallingProgress = clamp(fallingProgress, 0.0, 1.0);
    fallingProgress = 1.0 - pow(1.0 - fallingProgress, 3.0);
    newPosition.y -= fallingProgress * 0.2;
  
   //急速にサイズが拡大し、その後ゆっくりと縮小する
  //開始時のサイズ拡大（0.125に達した時点で１）と終了時のサイズ縮小（0.125から1.0の間で1から0に減少）を別々に計算し、そのうち小さい方を選択
    float sizeOpeningProgress = remap(progress, 0.0, 0.125, 0.0, 1.0);
    float sizeClosingProgress = remap(progress, 0.125, 1.0, 1.0, 0.0);
    float sizeProgress = min(sizeOpeningProgress, sizeClosingProgress);
    sizeProgress = clamp(sizeProgress, 0.0, 1.0);
  
    float twinklingProgress = remap(progress, 0.2, 0.8, 0.0, 1.0);
    twinklingProgress = clamp(twinklingProgress, 0.0, 1.0);
    float sizeTwinkling = sin(progress * 30.0) * 0.5 + 0.5;
  //twinklingProgressが0のとき、sizeTwinklingも0で、パーティクルが全く表示されないので1.0から引く
    sizeTwinkling = 1.0 - sizeTwinkling * twinklingProgress;

  
    vec4 modelPosition = modelMatrix * vec4(newPosition, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    gl_Position = projectionMatrix * viewPosition;
  
    gl_PointSize = uSize * uResolution.y * aSize * sizeProgress *sizeTwinkling;
    gl_PointSize *= 1.0 / - viewPosition.z;  //遠近法をシミュレート
  
    if(gl_PointSize < 1.0)
        gl_Position = vec4(9999.9);
}