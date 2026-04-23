export default function QuizCard({quiz}){

    return(

    <div>

        <h3>{quiz.question}</h3>

        {quiz.options.map((opt,i)=>(
        <p key={i}>{opt}</p>
        ))}

    </div>

    )

}