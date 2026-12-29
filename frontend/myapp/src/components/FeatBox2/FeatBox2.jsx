import "./FeatBox2.css";
const FeatBox2 = ({icon, content}) => {
    return(
        <div className="FeatBox2">
            <div className="FeatBox2-ImgContainer">
                <img className="FeatBox2-Img" src={icon}/>
            </div>
           <p>{content}</p>
        </div>
    )
}
export default FeatBox2;