export default function CourseCard({course}){

    return(
    <div style={{border:"1px solid #ddd", padding:"20px"}}>

        <h3>{course.title}</h3>
        <p>{course.description}</p>

    </div>
    )

}