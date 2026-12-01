function Logo () {
    return(
        <div 
            className="logo"
            style={{
                display: "flex",
                alignItems: "end",
                gap: "10px"
            }}
        >                                    
            <span 
                className="logo_1"
                style={{
                    color: "#FF7F50",
                    fontSize: "30px",
                    fontWeight: "700",                    
                }}
            >
                FORGE
            </span>
            <span 
                className="logo_2"
                style={{
                    fontSeight: 700,
                    fontSize: "25px",
                    color: "#565656",            
                    fontFamily: "inherit"        
                }}
            >
                desktop
            </span>
        </div>
    )
}
export default Logo;