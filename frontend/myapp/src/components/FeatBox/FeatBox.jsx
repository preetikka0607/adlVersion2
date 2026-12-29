import "./FeatBox.css";
const FeatBox = ({icon, heading, content}) => {
    return(
        <div className="FeatBox">
            <div className="FeatBox-ImgContainer">
                <img src={icon} className="FeatBox-Img" />
            </div>
           <h2 style={{marginBottom:"5px"}}>{heading}</h2>
           <p>{content}</p>
        </div>
    )
}
export default FeatBox;